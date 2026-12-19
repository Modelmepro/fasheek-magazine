import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import { RP_NAME, webauthnOrigin, webauthnRpId } from "@/lib/config";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { isDemoMode } from "@/lib/config";

const memoryChallenges = new Map<string, { challenge: string; expiresAt: number }>();

export async function registrationOptions(user: { id: string; email: string; name: string }) {
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: webauthnRpId(),
    userName: user.email,
    userDisplayName: user.name,
    userID: new TextEncoder().encode(user.id),
    attestationType: "none",
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "required",
    },
  });
  await storeChallenge(`reg:${user.id}`, options.challenge);
  return options;
}

export async function authenticationOptions(userId?: string) {
  const options = await generateAuthenticationOptions({
    rpID: webauthnRpId(),
    userVerification: "required",
  });
  await storeChallenge(`auth:${userId ?? "anon"}`, options.challenge);
  return options;
}

async function storeChallenge(key: string, challenge: string) {
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    memoryChallenges.set(key, { challenge, expiresAt: Date.now() + 60_000 });
    return;
  }
  await prisma.webAuthnChallenge.create({
    data: {
      userId: key.startsWith("reg:") ? key.slice(4) : undefined,
      challenge,
      purpose: key,
      expiresAt: new Date(Date.now() + 60_000),
    },
  });
}

export async function consumeChallenge(key: string): Promise<string | null> {
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    const record = memoryChallenges.get(key);
    memoryChallenges.delete(key);
    if (!record || record.expiresAt < Date.now()) return null;
    return record.challenge;
  }
  const record = await prisma.webAuthnChallenge.findFirst({
    where: { purpose: key, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!record) return null;
  await prisma.webAuthnChallenge.update({
    where: { id: record.id },
    data: { consumedAt: new Date() },
  });
  return record.challenge;
}

export async function verifyRegistration(params: {
  userId: string;
  response: unknown;
}) {
  const expectedChallenge = await consumeChallenge(`reg:${params.userId}`);
  if (!expectedChallenge) throw new Error("Registration challenge expired.");
  return verifyRegistrationResponse({
    response: params.response as never,
    expectedChallenge,
    expectedOrigin: webauthnOrigin(),
    expectedRPID: webauthnRpId(),
    requireUserVerification: true,
  });
}

export async function verifyAuthentication(params: {
  userId?: string;
  response: unknown;
  credential: { id: string; publicKey: Uint8Array; counter: number };
}) {
  const expectedChallenge = await consumeChallenge(`auth:${params.userId ?? "anon"}`);
  if (!expectedChallenge) throw new Error("Authentication challenge expired.");
  return verifyAuthenticationResponse({
    response: params.response as never,
    expectedChallenge,
    expectedOrigin: webauthnOrigin(),
    expectedRPID: webauthnRpId(),
    requireUserVerification: true,
    credential: {
      id: params.credential.id,
      publicKey: Uint8Array.from(params.credential.publicKey),
      counter: params.credential.counter,
    },
  });
}

export function credentialIdToString(id: Uint8Array): string {
  return isoBase64URL.fromBuffer(Uint8Array.from(id));
}

export function demoWebAuthnBlocked(): never {
  throw new Error(
    isDemoMode()
      ? "Demo mode does not complete live WebAuthn. Use the labeled demo workspace entry."
      : "WebAuthn is unavailable.",
  );
}
