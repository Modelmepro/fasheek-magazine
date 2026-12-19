import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { verifyAuthentication } from "@/lib/auth/webauthn";
import { encodeSession, SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/config";
import { getPrismaIfConfigured } from "@/lib/prisma";
import { appendAuditLog } from "@/lib/security/auditChain";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode does not verify live WebAuthn.", 403);
    }
    const body = (await request.json()) as { email?: string; response?: { id?: string } };
    if (!body.email || !body.response?.id) return jsonError("email and response are required.");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: { passkeys: true },
    });
    if (!user) return jsonError("Unknown user.", 404);
    const passkey = user.passkeys.find((row) => row.credentialId === body.response?.id);
    if (!passkey) return jsonError("Unknown passkey.", 401);
    const verification = await verifyAuthentication({
      userId: user.id,
      response: body.response,
      credential: {
        id: passkey.credentialId,
        publicKey: Uint8Array.from(passkey.publicKey),
        counter: Number(passkey.counter),
      },
    });
    if (!verification.verified) return jsonError("Biometric login failed.", 401);
    await prisma.passkey.update({
      where: { id: passkey.id },
      data: { counter: BigInt(verification.authenticationInfo.newCounter), lastUsedAt: new Date() },
    });
    await appendAuditLog({ userId: user.id, action: "passkey.login", payload: { email: user.email } });
    const response = NextResponse.json({ verified: true });
    response.cookies.set(
      SESSION_COOKIE,
      encodeSession({
        userId: user.id,
        email: user.email,
        name: user.name,
        demo: false,
        exp: Date.now() + 1000 * 60 * 60 * 12,
      }),
      SESSION_COOKIE_OPTIONS,
    );
    return response;
  } catch (error) {
    return failClosed(error);
  }
}
