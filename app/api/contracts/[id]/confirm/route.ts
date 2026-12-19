import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { confirmDemoContract } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { sendDualTransparencyReceipts } from "@/lib/contracts/transparency";
import { appendAuditLog } from "@/lib/security/auditChain";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { biometricSignature?: string; honor?: boolean };
    if (!body.honor) {
      return jsonError("Employer must explicitly confirm Yes — Confirm & Honor Contract Terms.");
    }
    if (!body.biometricSignature && !(guarded.session.demo || isDemoMode())) {
      return jsonError("WebAuthn biometric signature is required to confirm a ContractLedger.");
    }
    if (guarded.session.demo || isDemoMode()) {
      const contract = confirmDemoContract(id);
      if (!contract) return jsonError("Contract not found.", 404);
      return NextResponse.json({
        contract,
        demo: true,
        notice:
          "Demo confirmation recorded in the UI only. Dual-sided email and automated payouts stay blocked without live providers.",
      });
    }
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const ledger = await prisma.contractLedger.update({
      where: { id },
      data: {
        employerConfirmed: true,
        employerConfirmedAt: new Date(),
        biometricSignature: body.biometricSignature,
      },
      include: { workerPayee: true, entity: true, obligations: true },
    });
    await prisma.contractObligation.updateMany({
      where: { contractLedgerId: id },
      data: { status: "SCHEDULED_ACTIVE" },
    });
    await sendDualTransparencyReceipts({
      employerEmail: guarded.session.email,
      employeeEmail: ledger.workerPayee.email,
      employeeName: ledger.workerPayee.fullName,
      entityName: ledger.entity.name,
      basePay: ledger.workerPayee.basePayAmount,
      obligations: ledger.obligations.map((row) => ({
        description: row.description,
        amount: row.amount,
        dueDate: row.dueDate.toISOString().slice(0, 10),
        quotedClauseText: row.quotedClauseText,
      })),
    });
    await prisma.contractLedger.update({
      where: { id },
      data: { employeeNotifiedAt: new Date() },
    });
    await appendAuditLog({
      userId: guarded.session.userId,
      entityId: ledger.entityId,
      action: "contract.confirm",
      payload: { contractLedgerId: id },
    });
    return NextResponse.json({ ledger });
  } catch (error) {
    return failClosed(error);
  }
}
