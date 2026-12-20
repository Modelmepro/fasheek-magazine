import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { extractPdfText, hashPdf, parseContractPdf } from "@/lib/contracts/parse";
import { isDemoMode } from "@/lib/config";
import { demoWorkers } from "@/lib/demo/data";
import { addDemoContract, findDemoContractByHash, getDemoContracts, updateDemoContractHash } from "@/lib/demo/store";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { uploadContractPdfToVault } from "@/lib/storage/contracts";
import { appendAuditLog } from "@/lib/security/auditChain";

function isPdf(file: File, buffer: Buffer): boolean {
  const namedPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  return namedPdf && buffer.subarray(0, 4).toString("utf8") === "%PDF";
}

function matchWorkerByName<T extends { fullName: string }>(workers: T[], text: string): T | null {
  const haystack = text.toLowerCase();
  const matches = workers.filter((worker) => haystack.includes(worker.fullName.toLowerCase()));
  return matches.length === 1 ? matches[0] : null;
}

function confirmationSummary(params: {
  contractId: string;
  workerName: string;
  entityName: string;
  basePay: number;
  paySchedule: string;
  obligations: Array<{ type: string; description: string; amount: number; dueDate: string; quotedClauseText: string }>;
  demo: boolean;
  notice?: string;
}) {
  return {
    contractId: params.contractId,
    workerName: params.workerName,
    entityName: params.entityName,
    demo: params.demo,
    notice: params.notice,
    basePay: params.basePay,
    paySchedule: params.paySchedule,
    obligations: params.obligations,
    bonuses: params.obligations.filter((item) => item.type !== "BASE_SALARY"),
  };
}

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return jsonError("Drop a signed PDF to continue.");
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!isPdf(file, buffer)) return jsonError("Only signed PDF agreements can be uploaded.");
    const hash = hashPdf(buffer);

    if (guarded.session.demo || isDemoMode()) {
      await new Promise((resolve) => setTimeout(resolve, 1400));
      const extracted = await parseContractPdf({ buffer, startDate: new Date("2025-03-01") });
      const worker = demoWorkers[0];
      const existing =
        findDemoContractByHash(hash) ??
        getDemoContracts().find((row) => row.workerPayeeId === worker.id && !row.employerConfirmed) ??
        null;
      const contract = existing
        ? updateDemoContractHash(existing.id, hash) ?? existing
        : addDemoContract({
            workerPayeeId: worker.id,
            workerName: worker.fullName,
            entityId: worker.entityId,
            entityName: "Company A LLC",
            contractFileHash: hash,
            extractedSummary: {
              basePay: extracted.basePay,
              paySchedule: extracted.paySchedule,
              obligations: extracted.obligations.map((item) => ({
                type: item.type,
                amount: item.amount,
                dueDate: item.dueDate,
                clause: item.quotedClauseText,
              })),
            },
          });
      return NextResponse.json(
        confirmationSummary({
          contractId: contract.id,
          workerName: worker.fullName,
          entityName: "Company A LLC",
          basePay: extracted.basePay,
          paySchedule: extracted.paySchedule,
          obligations: extracted.obligations,
          demo: true,
          notice:
            "Demo extraction is labeled sample data. Live vault storage stays blocked until DEMO_MODE is off and provider keys are set.",
        }),
      );
    }

    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);

    const workers = await prisma.workerPayee.findMany({
      where: { isActive: true, entity: { userId: guarded.session.userId } },
      include: { entity: true },
    });
    if (workers.length === 0) {
      return jsonError("Add the employee or contractor before uploading their signed agreement.");
    }

    const requestedWorkerId = String(form.get("workerPayeeId") || "");
    let worker = requestedWorkerId ? workers.find((row) => row.id === requestedWorkerId) ?? null : null;
    if (!worker) {
      const text = await extractPdfText(buffer);
      worker = matchWorkerByName(workers, text);
    }
    if (!worker && workers.length === 1) worker = workers[0];
    if (!worker) {
      return NextResponse.json(
        {
          error: "Choose who this agreement is for.",
          workers: workers.map((row) => ({ id: row.id, fullName: row.fullName, entityName: row.entity.name })),
        },
        { status: 409 },
      );
    }

    const existing = await prisma.contractLedger.findFirst({
      where: { contractFileHash: hash, entity: { userId: guarded.session.userId } },
      include: { workerPayee: true, entity: true, obligations: true },
    });
    if (existing) {
      const summary = existing.extractedSummaryJson as {
        basePay?: number;
        paySchedule?: string;
        obligations?: Array<{ type: string; description: string; amount: number; dueDate: string; quotedClauseText: string }>;
      };
      return NextResponse.json(
        confirmationSummary({
          contractId: existing.id,
          workerName: existing.workerPayee.fullName,
          entityName: existing.entity.name,
          basePay: summary.basePay ?? existing.workerPayee.basePayAmount,
          paySchedule: summary.paySchedule ?? existing.workerPayee.paySchedule,
          obligations: summary.obligations ?? existing.obligations.map((row) => ({
            type: row.obligationType,
            description: row.description,
            amount: row.amount,
            dueDate: row.dueDate.toISOString().slice(0, 10),
            quotedClauseText: row.quotedClauseText,
          })),
          demo: false,
        }),
      );
    }

    const extracted = await parseContractPdf({ buffer, startDate: worker.startDate });
    const contractFileUrl = await uploadContractPdfToVault({
      buffer,
      userId: guarded.session.userId,
      entityId: worker.entityId,
    });

    const ledger = await prisma.contractLedger.create({
      data: {
        entityId: worker.entityId,
        workerPayeeId: worker.id,
        contractFileUrl,
        contractFileHash: hash,
        extractedSummaryJson: extracted as object,
        employerConfirmed: false,
        obligations: {
          create: extracted.obligations.map((item) => ({
            entityId: worker.entityId,
            workerPayeeId: worker.id,
            obligationType: item.type,
            description: item.description,
            amount: item.amount,
            dueDate: new Date(item.dueDate),
            quotedClauseText: item.quotedClauseText,
            status: "PENDING_EMPLOYER_CONFIRMATION",
          })),
        },
      },
    });

    await appendAuditLog({
      userId: guarded.session.userId,
      entityId: worker.entityId,
      action: "contract.upload-and-parse",
      payload: { contractLedgerId: ledger.id, hash, path: contractFileUrl },
    });

    return NextResponse.json(
      confirmationSummary({
        contractId: ledger.id,
        workerName: worker.fullName,
        entityName: worker.entity.name,
        basePay: extracted.basePay,
        paySchedule: extracted.paySchedule,
        obligations: extracted.obligations,
        demo: false,
      }),
    );
  } catch (error) {
    return failClosed(error);
  }
}
