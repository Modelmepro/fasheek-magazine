import { ConfigurationError, requireEnv } from "@/lib/config";
import { executeSettledPaydayRun } from "@/lib/payroll/executePayday";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";
import { withDecryptedProviderSecret } from "@/lib/security/vaultGuard";
import { plaidClient } from "@/lib/webhooks/verify";
import type { PrismaClient, RevenueInflow } from "@prisma/client";

const PLAID_TOKEN_PURPOSE = "plaid-access-token";
const PLAID_SYNC_CODES = new Set([
  "SYNC_UPDATES_AVAILABLE",
  "DEFAULT_UPDATE",
  "INITIAL_UPDATE",
  "HISTORICAL_UPDATE",
  "TRANSACTIONS_REMOVED",
]);

export interface RecordedDeposit {
  inflow: RevenueInflow;
  settled: boolean;
  payday: unknown;
}

async function recordDeposit(params: {
  prisma: PrismaClient;
  entityId: string;
  amount: number;
  pending: boolean;
  source: "plaid" | "mercury";
  externalId: string;
  pendingExternalId?: string | null;
  allowPayday: boolean;
}): Promise<RecordedDeposit> {
  const existing =
    (await params.prisma.revenueInflow.findUnique({
      where: { source_externalId: { source: params.source, externalId: params.externalId } },
    })) ||
    (params.pendingExternalId
      ? await params.prisma.revenueInflow.findUnique({
          where: {
            source_externalId: { source: params.source, externalId: params.pendingExternalId },
          },
        })
      : null);

  const wasPending = existing?.pending ?? true;
  const inflow = existing
    ? await params.prisma.revenueInflow.update({
        where: { id: existing.id },
        data: {
          amount: params.amount,
          pending: params.pending,
          externalId: params.externalId,
          settledAt: params.pending ? null : existing.settledAt ?? new Date(),
        },
      })
    : await params.prisma.revenueInflow.create({
        data: {
          entityId: params.entityId,
          amount: params.amount,
          pending: params.pending,
          source: params.source,
          externalId: params.externalId,
          settledAt: params.pending ? null : new Date(),
        },
      });

  await appendAuditLog({
    entityId: params.entityId,
    action: "bank.deposit",
    payload: { inflowId: inflow.id, pending: inflow.pending, amount: inflow.amount, source: params.source },
  });

  const becameSettled = !inflow.pending && (existing ? wasPending : true);
  if (becameSettled && params.allowPayday) {
    const payday = await executeSettledPaydayRun({
      entityId: params.entityId,
      revenueInflowId: inflow.id,
    });
    return { inflow, settled: true, payday };
  }

  return { inflow, settled: !inflow.pending, payday: null };
}

export async function handlePlaidDepositWebhook(rawBody: string): Promise<{
  ignored?: boolean;
  reason?: string;
  deposits: RecordedDeposit[];
}> {
  const payload = JSON.parse(rawBody) as {
    webhook_type?: string;
    webhook_code?: string;
    item_id?: string;
  };
  if (payload.webhook_type !== "TRANSACTIONS" || !payload.webhook_code || !PLAID_SYNC_CODES.has(payload.webhook_code)) {
    return { ignored: true, reason: "Plaid webhook is not a transactions update.", deposits: [] };
  }
  if (!payload.item_id) {
    throw new Error("Plaid transactions webhook is missing item_id.");
  }

  const prisma = getPrismaIfConfigured();
  if (!prisma) throw new ConfigurationError("Database is required.", ["DATABASE_URL", "DIRECT_URL"]);

  const entity = await prisma.businessEntity.findUnique({ where: { plaidItemId: payload.item_id } });
  if (!entity) {
    return { ignored: true, reason: "No BusinessEntity owns this Plaid item.", deposits: [] };
  }
  if (!entity.encryptedPlaidAccessToken) {
    throw new ConfigurationError("Linked Plaid item is missing an encrypted access token.");
  }

  const initialSync = !entity.plaidTransactionsCursor;
  const deposits: RecordedDeposit[] = [];

  await withDecryptedProviderSecret(
    entity.encryptedPlaidAccessToken,
    entity.id,
    PLAID_TOKEN_PURPOSE,
    async (secret) => {
      const accessToken = secret.toString("utf8");
      let cursor = entity.plaidTransactionsCursor ?? undefined;
      let hasMore = true;
      while (hasMore) {
        const page = await plaidClient().transactions.sync({
          access_token: accessToken,
          cursor,
        });
        const changed = [...page.added, ...page.modified];
        for (const transaction of changed) {
          if (entity.plaidAccountId && transaction.account_id !== entity.plaidAccountId) continue;
          if (transaction.amount >= 0) continue;
          const recentDeposit = transaction.date >= new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
          deposits.push(
            await recordDeposit({
              prisma,
              entityId: entity.id,
              amount: Math.abs(transaction.amount),
              pending: transaction.pending,
              source: "plaid",
              externalId: transaction.transaction_id,
              pendingExternalId: transaction.pending_transaction_id,
              allowPayday: !initialSync || recentDeposit,
            }),
          );
        }
        cursor = page.next_cursor;
        hasMore = page.has_more;
      }
      await prisma.businessEntity.update({
        where: { id: entity.id },
        data: { plaidTransactionsCursor: cursor ?? entity.plaidTransactionsCursor },
      });
    },
  );

  return { deposits };
}

interface MercuryTransaction {
  id: string;
  accountId: string;
  amount: number;
  status: string;
}

async function fetchMercuryTransaction(transactionId: string): Promise<MercuryTransaction> {
  const env = requireEnv(["MERCURY_API_TOKEN"]);
  const response = await fetch(`https://api.mercury.com/api/v1/transaction/${transactionId}`, {
    headers: { Authorization: `Bearer ${env.MERCURY_API_TOKEN}` },
  });
  if (!response.ok) {
    throw new Error(`Mercury transaction lookup failed with status ${response.status}.`);
  }
  return (await response.json()) as MercuryTransaction;
}

export async function handleMercuryDepositWebhook(rawBody: string): Promise<{
  ignored?: boolean;
  reason?: string;
  deposits: RecordedDeposit[];
}> {
  const payload = JSON.parse(rawBody) as {
    resourceType?: string;
    resourceId?: string;
    operationType?: string;
  };
  if (payload.resourceType !== "transaction" || !payload.resourceId) {
    return { ignored: true, reason: "Mercury webhook is not a transaction event.", deposits: [] };
  }

  const prisma = getPrismaIfConfigured();
  if (!prisma) throw new ConfigurationError("Database is required.", ["DATABASE_URL", "DIRECT_URL"]);

  const transaction = await fetchMercuryTransaction(payload.resourceId);
  const entity = await prisma.businessEntity.findUnique({
    where: { mercuryAccountId: transaction.accountId },
  });
  if (!entity) {
    return { ignored: true, reason: "No BusinessEntity owns this Mercury account.", deposits: [] };
  }
  if (transaction.amount <= 0) {
    return { ignored: true, reason: "Mercury transaction is not an incoming deposit.", deposits: [] };
  }
  if (transaction.status === "cancelled" || transaction.status === "failed" || transaction.status === "reversed" || transaction.status === "blocked") {
    return { ignored: true, reason: `Mercury transaction status ${transaction.status} is not a deposit.`, deposits: [] };
  }

  const pending = transaction.status === "pending";
  if (!pending && transaction.status !== "sent") {
    return { ignored: true, reason: `Mercury transaction status ${transaction.status} is not settled.`, deposits: [] };
  }

  const deposit = await recordDeposit({
    prisma,
    entityId: entity.id,
    amount: transaction.amount,
    pending,
    source: "mercury",
    externalId: transaction.id,
    allowPayday: true,
  });
  return { deposits: [deposit] };
}
