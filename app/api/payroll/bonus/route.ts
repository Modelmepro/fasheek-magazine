import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { calculateBonusPool } from "@/lib/payroll/bonuses";
import { verifyUserAssertion } from "@/lib/auth/assert";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";
import { runEmbeddedW2Payroll } from "@/lib/payroll/embedded";
import { payContractorAch } from "@/lib/payroll/contractors";
import { findActiveMandate, withDecryptedSecret } from "@/lib/security/vaultGuard";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const body = (await request.json()) as {
      entityId?: string;
      netProfit?: number;
      recipientCount?: number;
      webauthnResponse?: { id?: string };
    };
    const preview = calculateBonusPool({
      calculationMode: "FLAT_AMOUNT_PER_PERSON",
      fixedAmountValue: 500,
      minNetProfitThreshold: 0,
      maxBonusCap: 10000,
      recipientCount: body.recipientCount ?? 2,
      netProfit: body.netProfit ?? 25000,
    });
    if (guarded.session.demo || isDemoMode()) {
      return NextResponse.json({
        demo: true,
        preview,
        notice: "Demo bonus preview only. No disbursement occurs.",
      });
    }
    if (!body.webauthnResponse) {
      return jsonError("Biometric sign-off is required to trigger a spontaneous bonus.");
    }
    const signature = await verifyUserAssertion({
      userId: guarded.session.userId,
      response: body.webauthnResponse,
    });
    if (!body.entityId) return jsonError("entityId is required.");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const entity = await prisma.businessEntity.findUnique({
      where: { id: body.entityId },
      include: { workers: true },
    });
    if (!entity || entity.userId !== guarded.session.userId) return jsonError("Entity not found.", 404);

    const recipients = entity.workers.filter((worker) => worker.isActive);
    const pool = calculateBonusPool({
      calculationMode: "FLAT_AMOUNT_PER_PERSON",
      fixedAmountValue: 500,
      minNetProfitThreshold: 0,
      maxBonusCap: 10000,
      recipientCount: recipients.length,
      netProfit: body.netProfit ?? 25000,
    });
    const mandate = await findActiveMandate({
      userId: guarded.session.userId,
      entityId: entity.id,
      scopes: ["GLOBAL", "ENTITY", "ANNUAL_PROFIT_BONUS", "PAYROLL_W2_1099"],
    });

    for (const worker of recipients) {
      if (worker.workerType === "W2_EMPLOYEE") {
        if (!entity.embeddedPayrollCompanyId || !worker.externalPayrollWorkerId) {
          throw new Error("Embedded payroll IDs are required for W-2 bonus disbursement.");
        }
        const result = await runEmbeddedW2Payroll({
          companyId: entity.embeddedPayrollCompanyId,
          workerId: worker.externalPayrollWorkerId,
          grossAmount: pool.perPerson,
          supplemental: true,
        });
        await prisma.payrollRunLog.create({
          data: {
            entityId: entity.id,
            workerPayeeId: worker.id,
            workerType: worker.workerType,
            payoutType: "DISCRETIONARY_BONUS",
            grossAmount: pool.perPerson,
            employerTaxesWithheld: result.employerTaxes,
            netPaid: result.netPaid,
            payPeriodKey: `bonus-${new Date().toISOString().slice(0, 10)}`,
            confirmationNumber: result.confirmationNumber,
          },
        });
      } else {
        const paid = await withDecryptedSecret(
          worker.encryptedPayoutAccountRef,
          { userId: guarded.session.userId, entityId: entity.id, mandateId: mandate.id },
          async (secret) =>
            payContractorAch({
              destinationAccount: secret.toString("utf8"),
              amountCents: Math.round(pool.perPerson * 100),
              workerName: worker.fullName,
              w9Collected: worker.w9Collected,
            }),
        );
        await prisma.payrollRunLog.create({
          data: {
            entityId: entity.id,
            workerPayeeId: worker.id,
            workerType: worker.workerType,
            payoutType: "DISCRETIONARY_BONUS",
            grossAmount: pool.perPerson,
            netPaid: pool.perPerson,
            payPeriodKey: `bonus-${new Date().toISOString().slice(0, 10)}`,
            confirmationNumber: paid.confirmationNumber,
          },
        });
      }
    }

    const disbursement = await prisma.bonusDisbursement.create({
      data: {
        entityId: entity.id,
        triggerType: "SPONTANEOUS_SPOT",
        recipientScope: "ALL_ACTIVE",
        totalGrossDisbursed: pool.pool,
        recipientCount: recipients.length,
        reasonNote: "Spontaneous spot bonus authorized by biometric sign-off",
        biometricSignature: signature,
      },
    });
    await appendAuditLog({
      userId: guarded.session.userId,
      entityId: entity.id,
      action: "payroll.bonus",
      payload: { bonusDisbursementId: disbursement.id, pool: pool.pool },
    });
    return NextResponse.json({ disbursement, preview: pool });
  } catch (error) {
    return failClosed(error);
  }
}
