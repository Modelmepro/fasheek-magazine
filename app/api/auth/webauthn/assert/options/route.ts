import { NextResponse } from "next/server";
import { guardApi } from "@/lib/api/guard";
import { failClosed, jsonError } from "@/lib/http";
import { authenticationOptions } from "@/lib/auth/webauthn";
import { isDemoMode } from "@/lib/config";

export async function POST(request: Request) {
  const guarded = await guardApi(request);
  if ("error" in guarded && guarded.error) return guarded.error;
  if (!guarded.session) return jsonError("Authentication required.", 401);
  try {
    if (guarded.session.demo || isDemoMode()) {
      return jsonError("Demo mode does not start live WebAuthn.", 403);
    }
    const options = await authenticationOptions(guarded.session.userId);
    return NextResponse.json(options);
  } catch (error) {
    return failClosed(error);
  }
}
