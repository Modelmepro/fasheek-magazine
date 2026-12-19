import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { runEmbeddedW2Payroll } from "@/lib/payroll/embedded";
import { payContractorAch } from "@/lib/payroll/contractors";
import { demoWorkers } from "@/lib/demo/data";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const body = (await request.json()) as { workerId?: string };
    if (guarded.session.demo || isDemoMode()) {
      const worker = demoWorkers.find((row) => row.id === body.workerId) ?? demoWorkers[0];
      return NextResponse.json({
        demo: true,
        blocked: true,
        worker,
        notice: "Demo mode never submits W-2 payroll or 1099 ACH. Live runs fail closed without provider keys.",
      });
    }
    if (!body.workerId) return jsonError("workerId is required.");
    const { getPrismaIfConfigured } = await import("@/lib/prisma");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const worker = await prisma.workerPayee.findUnique({
      where: { id: body.workerId },
      include: { entity: true },
    });
    if (!worker) return jsonError("Worker not found.", 404);
    if (worker.workerType === "W2_EMPLOYEE") {
      if (!worker.entity.embeddedPayrollCompanyId || !worker.externalPayrollWorkerId) {
        return jsonError("Embedded payroll company and worker IDs are required.", 503);
      }
      const result = await runEmbeddedW2Payroll({
        companyId: worker.entity.embeddedPayrollCompanyId,
        workerId: worker.externalPayrollWorkerId,
        grossAmount: worker.basePayAmount,
        supplemental: false,
      });
      return NextResponse.json({ result });
    }
    const result = await payContractorAch({
      destinationAccount: worker.encryptedPayoutAccountRef,
      amountCents: Math.round(worker.basePayAmount * 100),
      workerName: worker.fullName,
      w9Collected: worker.w9Collected,
    });
    return NextResponse.json({ result });
  } catch (error) {
    return failClosed(error);
  }
}
