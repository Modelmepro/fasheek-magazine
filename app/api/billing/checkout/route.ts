import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { createCheckoutSession } from "@/lib/billing/stripe";
import { appUrl } from "@/lib/config";
import type { TierId } from "@/lib/tiers/limits";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { tier?: TierId; email?: string; hasUsedStarterTrial?: boolean };
    if (!body.tier || !body.email) return jsonError("tier and email are required.");
    if (isDemoMode()) {
      return NextResponse.json({
        demo: true,
        blocked: true,
        notice: "Demo mode never creates live Stripe Checkout sessions.",
      });
    }
    const session = await createCheckoutSession({
      tier: body.tier,
      customerEmail: body.email,
      successUrl: `${appUrl()}/dashboard`,
      cancelUrl: `${appUrl()}/pricing`,
      trialEligible: body.tier === "STARTER" && !body.hasUsedStarterTrial,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return failClosed(error);
  }
}
