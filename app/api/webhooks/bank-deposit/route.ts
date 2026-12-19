import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { consumeNonce, issueNonce } from "@/lib/security/nonce";
import { verifyPlaidOrMercury } from "@/lib/webhooks/verify";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { isDemoMode } from "@/lib/config";
import { executeSettledPaydayRun } from "@/lib/payroll/executePayday";
import { appendAuditLog } from "@/lib/security/auditChain";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never accepts bank-deposit webhooks that could trigger payouts.", 403);
    }
    const rawBody = await request.text();
    verifyPlaidOrMercury(request.headers, rawBody);
    const headerNonce = request.headers.get("x-veri-nonce");
    const nonce = headerNonce || (await issueNonce("bank-deposit"));
    const fresh = await consumeNonce(nonce, "bank-deposit");
    if (!fresh) {
      return jsonError("Webhook nonce already used or expired.", 409);
    }
    const payload = JSON.parse(rawBody) as {
      entityId?: string;
      amount?: number;
      pending?: boolean;
      source?: string;
      externalId?: string;
    };
    if (!payload.entityId || typeof payload.amount !== "number") {
      return jsonError("entityId and amount are required.");
    }
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const inflow = await prisma.revenueInflow.create({
      data: {
        entityId: payload.entityId,
        amount: payload.amount,
        pending: payload.pending ?? true,
        source: payload.source || "bank",
        externalId: payload.externalId,
        settledAt: payload.pending === false ? new Date() : null,
      },
    });
    await appendAuditLog({
      entityId: payload.entityId,
      action: "bank.deposit",
      payload: { inflowId: inflow.id, pending: inflow.pending, amount: inflow.amount },
    });

    if (inflow.pending === false) {
      const payday = await executeSettledPaydayRun({
        entityId: payload.entityId,
        revenueInflowId: inflow.id,
      });
      return NextResponse.json({ inflow, settled: true, payday });
    }

    return NextResponse.json({ inflow, settled: false });
  } catch (error) {
    return failClosed(error);
  }
}
