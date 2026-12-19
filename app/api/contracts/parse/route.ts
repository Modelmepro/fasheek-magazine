import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { hashPdf, parseContractPdf } from "@/lib/contracts/parse";
import { isDemoMode } from "@/lib/config";
import { getDemoContracts } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { storeEncryptedContractPdf } from "@/lib/storage/contracts";
import { findActiveMandate } from "@/lib/security/vaultGuard";
import { appendAuditLog } from "@/lib/security/auditChain";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return jsonError("A PDF file is required.");
    const buffer = Buffer.from(await file.arrayBuffer());
    const hash = hashPdf(buffer);

    if (guarded.session.demo || isDemoMode()) {
      const extracted = await parseContractPdf({ buffer, startDate: new Date("2025-03-01") });
      return NextResponse.json({
        demo: true,
        contractFileHash: hash,
        extracted,
        notice: "Demo extraction is labeled sample data. Nothing is scheduled until a live confirm with provider keys.",
        existing: getDemoContracts(),
      });
    }

    const entityId = String(form.get("entityId") || "");
    const workerPayeeId = String(form.get("workerPayeeId") || "");
    if (!entityId || !workerPayeeId) return jsonError("entityId and workerPayeeId are required.");

    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const worker = await prisma.workerPayee.findUnique({
      where: { id: workerPayeeId },
      include: { entity: true },
    });
    if (!worker || worker.entityId !== entityId || worker.entity.userId !== guarded.session.userId) {
      return jsonError("Worker or entity not found for this account.", 404);
    }

    const extracted = await parseContractPdf({ buffer, startDate: worker.startDate });
    const mandate = await findActiveMandate({
      userId: guarded.session.userId,
      entityId,
      scopes: ["GLOBAL", "ENTITY", "CONTRACT_LEDGER"],
    });
    const contractFileUrl = await storeEncryptedContractPdf({
      buffer,
      hash,
      userId: guarded.session.userId,
      entityId,
      mandateId: mandate.id,
    });

    const ledger = await prisma.contractLedger.create({
      data: {
        entityId,
        workerPayeeId,
        contractFileUrl,
        contractFileHash: hash,
        extractedSummaryJson: extracted as object,
        employerConfirmed: false,
        obligations: {
          create: extracted.obligations.map((item) => ({
            entityId,
            workerPayeeId,
            obligationType: item.type,
            description: item.description,
            amount: item.amount,
            dueDate: new Date(item.dueDate),
            quotedClauseText: item.quotedClauseText,
            status: "PENDING_EMPLOYER_CONFIRMATION",
          })),
        },
      },
      include: { obligations: true },
    });

    await appendAuditLog({
      userId: guarded.session.userId,
      entityId,
      action: "contract.parse",
      payload: { contractLedgerId: ledger.id, hash },
    });

    return NextResponse.json({
      ledger,
      status: "PENDING_EMPLOYER_CONFIRMATION",
    });
  } catch (error) {
    return failClosed(error);
  }
}
