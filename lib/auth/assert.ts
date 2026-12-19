import { getPrismaIfConfigured } from "@/lib/prisma";
import { verifyAuthentication } from "@/lib/auth/webauthn";

export async function verifyUserAssertion(params: {
  userId: string;
  response: { id?: string };
}): Promise<string> {
  if (!params.response?.id) {
    throw new Error("WebAuthn assertion is required.");
  }
  const prisma = getPrismaIfConfigured();
  if (!prisma) {
    throw new Error("Database is required for WebAuthn verification.");
  }
  const passkey = await prisma.passkey.findFirst({
    where: { userId: params.userId, credentialId: params.response.id },
  });
  if (!passkey) {
    throw new Error("Unknown passkey for this user.");
  }
  const verification = await verifyAuthentication({
    userId: params.userId,
    response: params.response,
    credential: {
      id: passkey.credentialId,
      publicKey: Uint8Array.from(passkey.publicKey),
      counter: Number(passkey.counter),
    },
  });
  if (!verification.verified) {
    throw new Error("WebAuthn biometric verification failed.");
  }
  await prisma.passkey.update({
    where: { id: passkey.id },
    data: { counter: BigInt(verification.authenticationInfo.newCounter), lastUsedAt: new Date() },
  });
  return params.response.id;
}
