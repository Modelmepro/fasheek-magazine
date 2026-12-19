import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { authenticationOptions } from "@/lib/auth/webauthn";
import { isDemoMode } from "@/lib/config";
import { getPrismaIfConfigured } from "@/lib/prisma";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode does not start live WebAuthn. Use the labeled demo workspace.", 403);
    }
    const body = (await request.json()) as { email?: string };
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required.", 503);
    const user = body.email ? await prisma.user.findUnique({ where: { email: body.email } }) : null;
    const options = await authenticationOptions(user?.id);
    return NextResponse.json(options);
  } catch (error) {
    return failClosed(error);
  }
}
