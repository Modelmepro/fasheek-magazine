import { NextResponse } from "next/server";
import { failClosed } from "@/lib/http";
import { verifyStripeWebhook } from "@/lib/webhooks/verify";
import { isDemoMode } from "@/lib/config";
import { jsonError } from "@/lib/http";

export async function POST(request: Request) {
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode never processes live Stripe webhooks.", 403);
    }
    const rawBody = await request.text();
    const event = verifyStripeWebhook(rawBody, request.headers.get("stripe-signature"));
    return NextResponse.json({ received: true, type: event.type });
  } catch (error) {
    return failClosed(error);
  }
}
