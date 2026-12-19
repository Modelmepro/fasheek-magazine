import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { registrationOptions } from "@/lib/auth/webauthn";
import { isDemoMode } from "@/lib/config";
import { getPrismaIfConfigured } from "@/lib/prisma";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  try {
    if (isDemoMode()) {
      return jsonError("Demo mode does not register live passkeys. Use the labeled demo workspace.", 403);
    }
    const body = (await request.json()) as { email?: string; name?: string };
    if (!body.email || !body.name) return jsonError("email and name are required.");
    const prisma = getPrismaIfConfigured();
    if (!prisma) return jsonError("Database is required for passkey registration.", 503);
    const user = await prisma.user.upsert({
      where: { email: body.email },
      update: { name: body.name },
      create: {
        email: body.email,
        name: body.name,
        subscription: { create: {} },
      },
    });
    const options = await registrationOptions(user);
    return NextResponse.json(options);
  } catch (error) {
    return failClosed(error);
  }
}
