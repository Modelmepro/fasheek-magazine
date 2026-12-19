import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { failClosed } from "@/lib/http";
import { enforceRateLimit } from "@/lib/security/rateLimit";

export async function guardApi(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const limit = await enforceRateLimit(ip);
    if (!limit.success) {
      return { error: NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 }) };
    }
    return { session: await getSession() };
  } catch (error) {
    return { error: failClosed(error) };
  }
}
