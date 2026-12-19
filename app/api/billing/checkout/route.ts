import { NextResponse } from "next/server";
import { failClosed, jsonError } from "@/lib/http";
import { isDemoMode } from "@/lib/config";
import { createCheckoutSession } from "@/lib/billing/stripe";
import { appUrl } from "@/lib/config";
import type { TierId } from "@/lib/tiers/limits";
import { guardApi } from "@/lib/api/guard";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { nextEnterpriseTier } from "@/lib/tiers/limits";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  try {
    const body = (await request.json()) as { tier?: TierId; email?: string };
    if (!body.tier) return jsonError("tier is required.");
    if (isDemoMode()) {
      return NextResponse.json({
        demo: true,
        blocked: true,
        notice: "Demo mode never creates live Stripe Checkout sessions.",
      });
    }
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const email = guarded.session?.email || body.email;
    if (!email) return jsonError("email is required.");
    const user = await prisma.user.findUnique({
      where: { email },
      include: { subscription: true },
    });
    const foundingCount = await prisma.subscriptionProfile.count({
      where: { foundingCohortNumber: { not: null } },
    });
    const tier =
      body.tier === "ENTERPRISE_FOUNDING" ? nextEnterpriseTier(foundingCount) : body.tier;
    const session = await createCheckoutSession({
      tier,
      customerEmail: email,
      successUrl: `${appUrl()}/dashboard`,
      cancelUrl: `${appUrl()}/pricing`,
      trialEligible: tier === "STARTER" && !user?.subscription?.hasUsedStarterTrial,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return failClosed(error);
  }
}
