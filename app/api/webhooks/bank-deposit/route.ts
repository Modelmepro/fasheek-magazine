import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { handleMercuryDepositWebhook, handlePlaidDepositWebhook } from "@/lib/webhooks/bankDeposit";
import { verifyBankWebhook } from "@/lib/webhooks/verify";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never accepts bank-deposit webhooks that could trigger payouts.", 403);
    }
    const rawBody = await request.text();
    const provider = await verifyBankWebhook(request.headers, rawBody);
    const result =
      provider === "plaid"
        ? await handlePlaidDepositWebhook(rawBody)
        : await handleMercuryDepositWebhook(rawBody);
    return NextResponse.json({ provider, ...result });
  } catch (error) {
    return failClosed(error);
  }
}
