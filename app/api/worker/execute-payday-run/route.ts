import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { executeSettledPaydayRun } from "@/lib/payroll/executePayday";
import { getPrismaIfConfigured } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never executes payday runs or moves money.", 403);
    }
    const body = (await request.json()) as { entityId?: string; revenueInflowId?: string };
    if (!body.entityId) return jsonError("entityId is required.");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);

    let revenueInflowId = body.revenueInflowId;
    if (!revenueInflowId) {
      const settled = await prisma.revenueInflow.findFirst({
        where: { entityId: body.entityId, pending: false },
        orderBy: { settledAt: "desc" },
      });
      revenueInflowId = settled?.id;
    }
    if (!revenueInflowId) {
      return jsonError("Payday waterfall runs only on settled deposits (pending === false).");
    }

    const result = await executeSettledPaydayRun({
      entityId: body.entityId,
      revenueInflowId,
    });
    return NextResponse.json(result);
  } catch (error) {
    return failClosed(error);
  }
}
