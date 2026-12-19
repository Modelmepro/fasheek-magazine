import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { executePaydayWaterfall } from "@/lib/payroll/waterfall";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { payBill } from "@/lib/agent/payBill";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never executes payday runs or moves money.", 403);
    }
    const body = (await request.json()) as { entityId?: string; revenueInflowId?: string };
    if (!body.entityId) return jsonError("entityId is required.");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const entity = await prisma.businessEntity.findUnique({
      where: { id: body.entityId },
      include: {
        paydayRules: true,
        billers: true,
        workers: true,
        obligations: true,
        user: { include: { subscription: true } },
        revenueInflows: true,
      },
    });
    if (!entity) return jsonError("Entity not found.", 404);
    const inflow = body.revenueInflowId
      ? entity.revenueInflows.find((row) => row.id === body.revenueInflowId)
      : entity.revenueInflows.find((row) => row.pending === false);
    if (!inflow || inflow.pending) {
      return jsonError("Payday waterfall runs only on settled deposits (pending === false).");
    }
    const rule = entity.paydayRules[0];
    const waterfall = executePaydayWaterfall({
      settledCash: inflow.amount,
      pending: inflow.pending,
      reserveBuffer: rule?.reserveBuffer ?? 0,
      tier: entity.user.subscription?.tier ?? "STARTER",
      payrollItems: entity.obligations
        .filter((row) => row.status === "SCHEDULED_ACTIVE")
        .map((row) => ({
          id: row.id,
          label: row.description,
          category: "PAYROLL" as const,
          amount: row.amount,
        })),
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

    for (const item of waterfall.paid.filter((row) => row.category !== "PAYROLL")) {
      const biller = entity.billers.find((row) => row.id === item.id);
      if (!biller) continue;
      await payBill({
        loginUrl: biller.loginUrl,
        paymentMode: biller.paymentMode,
        minimumDue: biller.lastMinimumDue,
        statementBalance: biller.lastStatementAmount,
        encryptedVaultRef: biller.encryptedVaultRef,
        vault: {
          userId: entity.userId,
          entityId: entity.id,
          mandateId: "required-active-mandate",
        },
      });
    }

    return NextResponse.json({ waterfall });
  } catch (error) {
    return failClosed(error);
  }
}
