import Stripe from "stripe";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";
import { FOUNDING_ANNUAL_UPFRONT, TIER_LIMITS, type TierId } from "@/lib/tiers/limits";

const PRICE_ENV: Record<TierId, string> = {
  STARTER: "STRIPE_PRICE_STARTER",
  GROWTH: "STRIPE_PRICE_GROWTH",
  PRIVATE_WEALTH: "STRIPE_PRICE_PRIVATE_WEALTH",
  ENTERPRISE_FOUNDING: "STRIPE_PRICE_ENTERPRISE_FOUNDING",
  ENTERPRISE_CORE: "STRIPE_PRICE_ENTERPRISE_CORE",
  ENTERPRISE_SCALE: "STRIPE_PRICE_ENTERPRISE_SCALE",
  ENTERPRISE_INSTITUTIONAL: "STRIPE_PRICE_ENTERPRISE_INSTITUTIONAL",
};

export function getStripe(): Stripe {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never creates live Stripe Checkout sessions or charges.");
  }
  const env = requireEnv(["STRIPE_SECRET_KEY"]);
  return new Stripe(env.STRIPE_SECRET_KEY);
}

export function priceIdForTier(tier: TierId): string {
  const envName = PRICE_ENV[tier];
  const value = process.env[envName]?.trim();
  if (!value) {
    throw new ConfigurationError(`Missing Stripe price id ${envName}.`, [envName]);
  }
  return value;
}

export async function createCheckoutSession(params: {
  tier: TierId;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
  trialEligible: boolean;
}) {
  const stripe = getStripe();
  const limits = TIER_LIMITS[params.tier];
  const price = priceIdForTier(params.tier);
  return stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: params.customerEmail,
    line_items: [{ price, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    subscription_data:
      params.tier === "STARTER" && params.trialEligible
        ? { trial_period_days: 30 }
        : params.tier === "ENTERPRISE_FOUNDING"
          ? {
              metadata: {
                billedAnnuallyUpfront: String(FOUNDING_ANNUAL_UPFRONT),
                monthlyHeadline: String(limits.monthlyHeadline),
              },
            }
          : undefined,
    metadata: { tier: params.tier, brand: "Veri Clearance" },
  });
}
