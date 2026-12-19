import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { ConfigurationError, isDemoMode, optionalEnv } from "@/lib/config";
import { demoUser } from "@/lib/demo/data";

export const SESSION_COOKIE = "vc_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  demo: boolean;
  exp: number;
}

function secret(): string {
  const value = optionalEnv("SESSION_SECRET") || optionalEnv("COOKIE_ENCRYPTION_KEY");
  if (value) return value;
  if (isDemoMode()) return "demo-mode-session-not-for-production";
  throw new ConfigurationError("SESSION_SECRET is required outside demo mode.", ["SESSION_SECRET"]);
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeSession(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  const expected = sign(body);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  if (payload.exp < Date.now()) return null;
  return payload;
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return decodeSession(store.get(SESSION_COOKIE)?.value);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error("Authentication required.");
  }
  return session;
}

export function demoSession(): SessionPayload {
  return {
    userId: demoUser.id,
    email: demoUser.email,
    name: demoUser.name,
    demo: true,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 12,
};
