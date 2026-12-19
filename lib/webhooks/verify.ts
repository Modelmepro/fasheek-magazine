import { createHash, createHmac, timingSafeEqual } from "crypto";
import { decodeProtectedHeader, importJWK, jwtVerify } from "jose";
import { PlaidClient, PlaidEnvironment } from "plaid";
import Stripe from "stripe";
import { ConfigurationError, isDemoMode, requireEnv } from "@/lib/config";

const REPLAY_WINDOW_SECONDS = 5 * 60;
const plaidKeyCache = new Map<string, { jwk: Record<string, unknown>; expiresAt: number | null }>();

export class WebhookVerificationError extends Error {
  readonly status = 401;

  constructor(message: string) {
    super(message);
    this.name = "WebhookVerificationError";
  }
}

export function verifySharedSecret(headerValue: string | null, secretName: string): void {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never accepts live bank-deposit webhooks that could move money.");
  }
  const secret = requireEnv([secretName])[secretName];
  if (!headerValue) {
    throw new WebhookVerificationError("Missing webhook signature.");
  }
  const a = Buffer.from(headerValue);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new WebhookVerificationError("Webhook signature verification failed.");
  }
}

function plaidClient(): PlaidClient {
  const env = requireEnv(["PLAID_CLIENT_ID", "PLAID_SECRET"]);
  const plaidEnv = (process.env.PLAID_ENV || "sandbox").toLowerCase();
  return new PlaidClient({
    clientId: env.PLAID_CLIENT_ID,
    secret: env.PLAID_SECRET,
    environment: plaidEnv === "production" ? PlaidEnvironment.Production : PlaidEnvironment.Sandbox,
  });
}

function hashesMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function verifyPlaidWebhook(headers: Headers, rawBody: string): Promise<void> {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never accepts live bank-deposit webhooks that could move money.");
  }
  const jwt = headers.get("plaid-verification");
  if (!jwt) {
    throw new WebhookVerificationError("Missing Plaid-Verification header.");
  }

  const header = decodeProtectedHeader(jwt);
  if (header.alg !== "ES256" || !header.kid) {
    throw new WebhookVerificationError("Plaid webhook JWT header is invalid.");
  }

  const cached = plaidKeyCache.get(header.kid);
  let jwk = cached && (cached.expiresAt === null || cached.expiresAt > Date.now() / 1000) ? cached.jwk : null;
  if (!jwk) {
    const response = await plaidClient().webhook.getVerificationKey({ key_id: header.kid });
    if (response.key.expired_at && response.key.expired_at <= Date.now() / 1000) {
      throw new WebhookVerificationError("Plaid webhook verification key has expired.");
    }
    jwk = {
      alg: response.key.alg,
      crv: response.key.crv,
      kid: response.key.kid,
      kty: response.key.kty,
      use: response.key.use,
      x: response.key.x,
      y: response.key.y,
    };
    plaidKeyCache.set(header.kid, { jwk, expiresAt: response.key.expired_at });
  }

  const key = await importJWK(jwk, "ES256");
  const verified = await jwtVerify(jwt, key, { algorithms: ["ES256"] });
  const issuedAt = verified.payload.iat;
  if (typeof issuedAt !== "number" || Math.abs(Date.now() / 1000 - issuedAt) > REPLAY_WINDOW_SECONDS) {
    throw new WebhookVerificationError("Plaid webhook is outside the 5-minute verification window.");
  }
  const claimedHash = verified.payload.request_body_sha256;
  if (typeof claimedHash !== "string") {
    throw new WebhookVerificationError("Plaid webhook JWT is missing request_body_sha256.");
  }
  const bodyHash = createHash("sha256").update(rawBody).digest("hex");
  if (!hashesMatch(bodyHash, claimedHash)) {
    throw new WebhookVerificationError("Plaid webhook body hash verification failed.");
  }
}

export function verifyMercuryWebhook(headers: Headers, rawBody: string): void {
  if (isDemoMode()) {
    throw new ConfigurationError("Demo mode never accepts live bank-deposit webhooks that could move money.");
  }
  const signatureHeader = headers.get("mercury-signature");
  if (!signatureHeader) {
    throw new WebhookVerificationError("Missing Mercury-Signature header.");
  }
  const secret = requireEnv(["MERCURY_WEBHOOK_SECRET"]).MERCURY_WEBHOOK_SECRET;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((part) => {
      const index = part.indexOf("=");
      return [part.slice(0, index).trim(), part.slice(index + 1).trim()];
    }),
  );
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) {
    throw new WebhookVerificationError("Mercury-Signature header is malformed.");
  }
  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds) || Math.abs(Date.now() / 1000 - timestampSeconds) > REPLAY_WINDOW_SECONDS) {
    throw new WebhookVerificationError("Mercury webhook is outside the 5-minute verification window.");
  }
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  if (!hashesMatch(signature, expected)) {
    throw new WebhookVerificationError("Mercury webhook signature verification failed.");
  }
}

export async function verifyBankWebhook(
  headers: Headers,
  rawBody: string,
): Promise<"plaid" | "mercury"> {
  if (headers.get("mercury-signature")) {
    verifyMercuryWebhook(headers, rawBody);
    return "mercury";
  }
  if (headers.get("plaid-verification")) {
    await verifyPlaidWebhook(headers, rawBody);
    return "plaid";
  }
  throw new WebhookVerificationError("No recognized bank webhook signature header.");
}

export function verifyStripeWebhook(rawBody: string, signature: string | null, connect = false): Stripe.Event {
  const secretName = connect ? "STRIPE_CONNECT_WEBHOOK_SECRET" : "STRIPE_WEBHOOK_SECRET";
  const env = requireEnv(["STRIPE_SECRET_KEY", secretName]);
  if (!signature) throw new Error("Missing Stripe-Signature header.");
  const stripe = new Stripe(env.STRIPE_SECRET_KEY);
  return stripe.webhooks.constructEvent(rawBody, signature, env[secretName]);
}

export { plaidClient };
