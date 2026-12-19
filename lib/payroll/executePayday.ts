import { payBill } from "@/lib/agent/payBill";
import { ConfigurationError, isDemoMode } from "@/lib/config";
import { executePaydayWaterfall } from "@/lib/payroll/waterfall";
import { runEmbeddedW2Payroll } from "@/lib/payroll/embedded";
import { payContractorAch } from "@/lib/payroll/contractors";
import { currentDuePayPeriod, obligationPayPeriodKey } from "@/lib/payroll/paySchedule";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";
import { findActiveMandate, withDecryptedSecret } from "@/lib/security/vaultGuard";
import type { TierId } from "@/lib/tiers/limits";

export async function executeSettledPaydayRun(params: {
  entityId: string;
  revenueInflowId: string;
}) {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never executes payday runs or moves money.");
  }
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    throw new ConfigurationError("Payday execution requires DATABASE_URL and DIRECT_URL.");
  }

  const entity = await prisma.businessEntity.findUnique({
    where: { id: params.entityId },
    include: {
      paydayRules: true,
      billers: true,
      workers: true,
      obligations: { include: { workerPayee: true } },
      payrollRunLogs: true,
      user: { include: { subscription: true } },
      revenueInflows: true,
    },
  });
  if (!entity) throw new Error("Entity not found.");

  const inflow = entity.revenueInflows.find((row) => row.id === params.revenueInflowId);
  if (!inflow || inflow.pending) {
    throw new Error("Payday waterfall runs only on settled deposits (pending === false).");
  }

  const existingRun = await prisma.paydayRun.findFirst({
    where: { revenueInflowId: inflow.id, status: "COMPLETED" },
    orderBy: { completedAt: "desc" },
  });
  if (existingRun) {
    return { run: existingRun, waterfall: existingRun.summaryJson, alreadyCompleted: true };
  }

  const now = new Date();
  const paidKeys = new Set(
    entity.payrollRunLogs.map((row) => `${row.workerPayeeId}:${row.payoutType}:${row.payPeriodKey}`),
  );

  const dueWorkers = entity.workers.flatMap((worker) => {
    if (!worker.isActive) return [];
    const period = currentDuePayPeriod({
      paySchedule: worker.paySchedule,
      startDate: worker.startDate,
      now,
    });
    if (!period?.due) return [];
    if (paidKeys.has(`${worker.id}:REGULAR_PAYROLL:${period.payPeriodKey}`)) return [];
    return [{ worker, payPeriodKey: period.payPeriodKey }];
  });

  const dueObligations = entity.obligations.filter((row) => {
    if (row.status !== "SCHEDULED_ACTIVE") return false;
    if (row.dueDate.getTime() > now.getTime()) return false;
    return !paidKeys.has(`${row.workerPayeeId}:CONTRACTUAL_BONUS:${obligationPayPeriodKey(row.id)}`);
  });

  const rule = entity.paydayRules[0];
  const reserveBuffer = rule?.reserveBuffer ?? 0;
  const run = await prisma.paydayRun.create({
    data: {
      entityId: entity.id,
      revenueInflowId: inflow.id,
      status: "RUNNING",
      reserveBufferApplied: reserveBuffer,
    },
  });

  const payrollItems = [
    ...dueWorkers.map(({ worker }) => ({
      id: `worker:${worker.id}`,
      label: worker.fullName,
      category: "PAYROLL" as const,
      amount: worker.basePayAmount,
    })),
    ...dueObligations.map((row) => ({
      id: `obligation:${row.id}`,
      label: row.description,
      category: "PAYROLL" as const,
      amount: row.amount,
    })),
  ];

  const waterfall = executePaydayWaterfall({
    settledCash: inflow.amount,
    pending: inflow.pending,
    reserveBuffer,
    tier: (entity.user.subscription?.tier ?? "STARTER") as TierId,
    payrollItems,
    billers: entity.billers
      .filter((row) => row.isActive)
      .map((row) => ({
        id: row.id,
        name: row.name,
        category: row.category,
        paymentMode: row.paymentMode,
        minimumDue: row.lastMinimumDue,
        statementBalance: row.lastStatementAmount,
      })),
  });

  try {
    for (const item of waterfall.paid) {
      if (item.id.startsWith("worker:")) {
        const due = dueWorkers.find((row) => row.worker.id === item.id.slice(7));
        if (!due) continue;
        await payWorker({
          prisma,
          entity,
          worker: due.worker,
          payoutType: "REGULAR_PAYROLL",
          amount: item.amount,
          payPeriodKey: due.payPeriodKey,
        });
      } else if (item.id.startsWith("obligation:")) {
        const obligation = dueObligations.find((row) => row.id === item.id.slice(11));
        if (!obligation) continue;
        await payWorker({
          prisma,
          entity,
          worker: obligation.workerPayee,
          payoutType: "CONTRACTUAL_BONUS",
          amount: item.amount,
          payPeriodKey: obligationPayPeriodKey(obligation.id),
        });
        await prisma.contractObligation.update({
          where: { id: obligation.id },
          data: { status: "PAID", paidAt: new Date() },
        });
      } else {
        const biller = entity.billers.find((row) => row.id === item.id);
        if (!biller) continue;
        const mandate = await findActiveMandate({
          userId: entity.userId,
          entityId: entity.id,
          billerId: biller.id,
          scopes: ["GLOBAL", "ENTITY", "BILLER"],
        });
        try {
          const paid = await payBill({
            loginUrl: biller.loginUrl,
            paymentMode: biller.paymentMode,
            minimumDue: biller.lastMinimumDue,
            statementBalance: biller.lastStatementAmount,
            encryptedVaultRef: biller.encryptedVaultRef,
            vault: { userId: entity.userId, entityId: entity.id, mandateId: mandate.id },
          });
          await prisma.paymentLog.create({
            data: {
              entityId: entity.id,
              billerId: biller.id,
              paydayRunId: run.id,
              amount: paid.amount,
              paymentMode: biller.paymentMode,
              status: "SUCCEEDED",
              confirmationNumber: paid.confirmationNumber,
            },
          });
        } catch (error) {
          await prisma.paymentLog.create({
            data: {
              entityId: entity.id,
              billerId: biller.id,
              paydayRunId: run.id,
              amount: item.amount,
              paymentMode: biller.paymentMode,
              status: "FAILED",
              errorMessage: error instanceof Error ? error.message : "Bill payment failed",
            },
          });
          throw error;
        }
      }
    }

    for (const item of waterfall.skipped) {
      if (!item.id.startsWith("worker:") && !item.id.startsWith("obligation:")) {
        const biller = entity.billers.find((row) => row.id === item.id);
        await prisma.paymentLog.create({
          data: {
            entityId: entity.id,
            billerId: biller?.id,
            paydayRunId: run.id,
            amount: item.amount,
            paymentMode: biller?.paymentMode ?? "FULL_STATEMENT",
            status: "SKIPPED_RESERVE",
            errorMessage: item.reason,
          },
        });
      }
    }

    const completed = await prisma.paydayRun.update({
      where: { id: run.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        summaryJson: waterfall as object,
      },
    });
    await appendAuditLog({
      userId: entity.userId,
      entityId: entity.id,
      action: "payday.run",
      payload: { paydayRunId: run.id, paid: waterfall.paid.length },
    });
    return { run: completed, waterfall };
  } catch (error) {
    await prisma.paydayRun.update({
      where: { id: run.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        summaryJson: { error: error instanceof Error ? error.message : "Payday run failed" },
      },
    });
    throw error;
  }
}

async function payWorker(params: {
  prisma: NonNullable<ReturnType<typeof getPrismaIfConfigured>>;
  entity: { id: string; userId: string; embeddedPayrollCompanyId: string | null };
  worker: {
    id: string;
    workerType: "W2_EMPLOYEE" | "CONTRACTOR_1099";
    fullName: string;
    basePayAmount: number;
    w9Collected: boolean;
    encryptedPayoutAccountRef: string;
    externalPayrollWorkerId: string | null;
  };
  payoutType: "REGULAR_PAYROLL" | "CONTRACTUAL_BONUS" | "DISCRETIONARY_BONUS";
  amount: number;
  payPeriodKey: string;
}) {
  const alreadyPaid = await params.prisma.payrollRunLog.findFirst({
    where: {
      workerPayeeId: params.worker.id,
      payoutType: params.payoutType,
      payPeriodKey: params.payPeriodKey,
    },
  });
  if (alreadyPaid) return;

  const mandate = await findActiveMandate({
    userId: params.entity.userId,
    entityId: params.entity.id,
    scopes: ["GLOBAL", "ENTITY", "PAYROLL_W2_1099", "CONTRACT_LEDGER"],
  });
  const vault = { userId: params.entity.userId, entityId: params.entity.id, mandateId: mandate.id };

  if (params.worker.workerType === "W2_EMPLOYEE") {
    if (!params.entity.embeddedPayrollCompanyId || !params.worker.externalPayrollWorkerId) {
      throw new Error("Embedded payroll company and worker IDs are required.");
    }
    const result = await runEmbeddedW2Payroll({
      companyId: params.entity.embeddedPayrollCompanyId,
      workerId: params.worker.externalPayrollWorkerId,
      grossAmount: params.amount,
      supplemental: params.payoutType !== "REGULAR_PAYROLL",
    });
    await params.prisma.payrollRunLog.create({
      data: {
        entityId: params.entity.id,
        workerPayeeId: params.worker.id,
        workerType: params.worker.workerType,
        payoutType: params.payoutType,
        grossAmount: params.amount,
        employerTaxesWithheld: result.employerTaxes,
        netPaid: result.netPaid,
        payPeriodKey: params.payPeriodKey,
        confirmationNumber: result.confirmationNumber,
      },
    });
    return;
  }

  if (!params.worker.w9Collected) {
    throw new Error("1099 payout refused: W-9 has not been collected.");
  }
  const confirmation = await withDecryptedSecret(
    params.worker.encryptedPayoutAccountRef,
    vault,
    async (secret) =>
      payContractorAch({
        destinationAccount: secret.toString("utf8"),
        amountCents: Math.round(params.amount * 100),
        workerName: params.worker.fullName,
        w9Collected: params.worker.w9Collected,
      }),
  );
  await params.prisma.payrollRunLog.create({
    data: {
      entityId: params.entity.id,
      workerPayeeId: params.worker.id,
      workerType: params.worker.workerType,
      payoutType: params.payoutType,
      grossAmount: params.amount,
      employerTaxesWithheld: 0,
      netPaid: params.amount,
      payPeriodKey: params.payPeriodKey,
      confirmationNumber: confirmation.confirmationNumber,
    },
  });
}
