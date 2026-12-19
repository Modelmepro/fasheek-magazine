import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";
import { demoSession, encodeSession, SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/auth/session";
import { jsonError } from "@/lib/http";

export async function POST() {
  if (!isDemoMode()) {
    return jsonError("Demo workspace is available only when DEMO_MODE=true.", 403);
  }
  const response = NextResponse.json({
    ok: true,
    demo: true,
    notice: "Labeled demo workspace. No money movement or vault decrypts occur.",
  });
  response.cookies.set(SESSION_COOKIE, encodeSession(demoSession()), SESSION_COOKIE_OPTIONS);
  return response;
}
