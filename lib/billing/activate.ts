import type Stripe from "stripe";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { ConfigurationError } from "@/lib/config";
import {
  FOUNDING_COHORT_CAP,
  FOUNDING_MONTHLY_RATE,
  foundingRateLockExpiresAt,
  nextEnterpriseTier,
  type TierId,
} from "@/lib/tiers/limits";
import { getStripe } from "@/lib/billing/stripe";
import { appendAuditLog } from "@/lib/security/auditChain";

const TIERS: TierId[] = [
  "STARTER",
  "GROWTH",
  "PRIVATE_WEALTH",
  "ENTERPRISE_FOUNDING",
  "ENTERPRISE_CORE",
  "ENTERPRISE_SCALE",
  "ENTERPRISE_INSTITUTIONAL",
];

function asTier(value: string | undefined): TierId {
  if (value && TIERS.includes(value as TierId)) return value as TierId;
  return "STARTER";
}

export async function activateSubscriptionFromStripeEvent(event: Stripe.Event) {
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    throw new ConfigurationError("Stripe activation requires DATABASE_URL and DIRECT_URL.");
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email = session.customer_email || session.customer_details?.email;
    const tier = asTier(session.metadata?.tier);
    if (!email) throw new Error("Checkout session is missing customer email.");
    return activateProfile({
      email,
      name: session.customer_details?.name || email,
      tier,
      stripeCustomerId: typeof session.customer === "string" ? session.customer : session.customer?.id,
      stripeSubscriptionId:
        typeof session.subscription === "string" ? session.subscription : session.subscription?.id,
      status: "active",
    });
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "invoice.paid"
  ) {
    const object = event.data.object as Stripe.Subscription | Stripe.Invoice;
    const subscriptionId =
      "subscription" in object && typeof object.subscription === "string"
        ? object.subscription
        : "id" in object
          ? object.id
          : undefined;
    const customerId = typeof object.customer === "string" ? object.customer : object.customer?.id;
    if (!customerId) return { ignored: true };
    const profile = await prisma.subscriptionProfile.findFirst({
      where: { stripeCustomerId: customerId },
      include: { user: true },
    });
    if (!profile) return { ignored: true };
    const status = "status" in object ? String(object.status) : "active";
    await prisma.subscriptionProfile.update({
      where: { id: profile.id },
      data: {
        subscriptionStatus: status === "trialing" || status === "active" || status === "paid" ? "active" : status,
        stripeSubscriptionId: subscriptionId ?? profile.stripeSubscriptionId,
      },
    });
    return { updated: true, userId: profile.userId };
  }

  return { ignored: true, type: event.type };
}

async function activateProfile(params: {
  email: string;
  name: string;
  tier: TierId;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  status: string;
}) {
  const prisma = getPrismaIfConfigured();
  if (!prisma) throw new ConfigurationError("Database is required.");

  const user = await prisma.user.upsert({
    where: { email: params.email },
    update: { name: params.name },
    create: { email: params.email, name: params.name },
  });

  const existing = await prisma.subscriptionProfile.findUnique({ where: { userId: user.id } });
  let tier = params.tier;
  const foundingCount = await prisma.subscriptionProfile.count({
    where: { foundingCohortNumber: { not: null } },
  });

  if (tier === "ENTERPRISE_FOUNDING" && foundingCount >= FOUNDING_COHORT_CAP && !existing?.foundingCohortNumber) {
    tier = nextEnterpriseTier(foundingCount);
  }

  const activatedAt = new Date();
  const starterTrial = tier === "STARTER" && !existing?.hasUsedStarterTrial;
  if (tier === "STARTER" && existing?.hasUsedStarterTrial && params.stripeSubscriptionId) {
    const stripe = getStripe();
    await stripe.subscriptions.update(params.stripeSubscriptionId, { trial_end: "now" });
  }

  const founding =
    tier === "ENTERPRISE_FOUNDING" && foundingCount < FOUNDING_COHORT_CAP
      ? {
          foundingCohortNumber: existing?.foundingCohortNumber ?? foundingCount + 1,
          lockedMonthlyRate: FOUNDING_MONTHLY_RATE,
          rateLockExpiresAt: existing?.rateLockExpiresAt ?? foundingRateLockExpiresAt(activatedAt),
        }
      : {};

  const trialEnds = starterTrial ? new Date(activatedAt.getTime() + 30 * 24 * 60 * 60 * 1000) : existing?.starterTrialEndsAt;

  const profile = await prisma.subscriptionProfile.upsert({
    where: { userId: user.id },
    update: {
      tier,
      stripeCustomerId: params.stripeCustomerId,
      stripeSubscriptionId: params.stripeSubscriptionId,
      subscriptionStatus: "active",
      hasUsedStarterTrial: existing?.hasUsedStarterTrial || tier === "STARTER",
      starterTrialEndsAt: trialEnds,
      ...founding,
    },
    create: {
      userId: user.id,
      tier,
      stripeCustomerId: params.stripeCustomerId,
      stripeSubscriptionId: params.stripeSubscriptionId,
      subscriptionStatus: "active",
      hasUsedStarterTrial: tier === "STARTER",
      starterTrialEndsAt: trialEnds,
      ...founding,
    },
  });

  await appendAuditLog({
    userId: user.id,
    action: "billing.activate",
    payload: {
      tier: profile.tier,
      foundingCohortNumber: profile.foundingCohortNumber,
      hasUsedStarterTrial: profile.hasUsedStarterTrial,
    },
  });

  return { userId: user.id, profile };
}
