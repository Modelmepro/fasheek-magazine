import { createHmac, timingSafeEqual } from "crypto";
import Stripe from "stripe";
import { ConfigurationError, isDemoMode, optionalEnv, requireEnv } from "@/lib/config";

export function verifySharedSecret(headerValue: string | null, secretName: string): void {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never accepts live bank-deposit webhooks that could move money.");
  }
  const secret = requireEnv([secretName])[secretName];
  if (!headerValue) {
    throw new Error("Missing webhook signature.");
  }
  const a = Buffer.from(headerValue);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("Webhook signature verification failed.");
  }
}

export function verifyPlaidOrMercury(headers: Headers, rawBody: string): "plaid" | "mercury" {
  const mercury = headers.get("mercury-signature") || headers.get("x-mercury-signature");
  const plaid = headers.get("plaid-verification") || headers.get("x-plaid-signature");

  if (mercury) {
    const secret = requireEnv(["MERCURY_WEBHOOK_SECRET"]).MERCURY_WEBHOOK_SECRET;
    const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
    const a = Buffer.from(mercury);
    const b = Buffer.from(digest);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("Mercury webhook signature verification failed.");
    }
    return "mercury";
  }

  if (plaid) {
    const secret = optionalEnv("PLAID_WEBHOOK_SECRET");
    if (!secret) {
      throw new ConfigurationError("PLAID_WEBHOOK_SECRET is required to verify Plaid webhooks.", [
        "PLAID_WEBHOOK_SECRET",
      ]);
    }
    const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
    if (digest !== plaid && !plaid.includes(digest)) {
      throw new Error("Plaid webhook signature verification failed.");
    }
    return "plaid";
  }

  throw new Error("No recognized bank webhook signature header.");
}

export function verifyStripeWebhook(rawBody: string, signature: string | null, connect = false): Stripe.Event {
  const secretName = connect ? "STRIPE_CONNECT_WEBHOOK_SECRET" : "STRIPE_WEBHOOK_SECRET";
  const env = requireEnv(["STRIPE_SECRET_KEY", secretName]);
  if (!signature) throw new Error("Missing Stripe-Signature header.");
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  return stripe.webhooks.constructEvent(rawBody, signature, env[secretName]);
}
