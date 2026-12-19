import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { calculateBonusPool } from "@/lib/payroll/bonuses";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    const body = (await request.json()) as {
      biometricSignature?: string;
      netProfit?: number;
      recipientCount?: number;
    };
    if (!body.biometricSignature && !(guarded.session.demo || isDemoMode())) {
      return jsonError("Biometric sign-off is required to trigger a spontaneous bonus.");
    }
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
    return jsonError("Live bonus disbursement requires payroll provider keys and fails closed until configured.", 503);
  } catch (error) {
    return failClosed(error);
  }
}
