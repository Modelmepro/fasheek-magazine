import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SECURITY_HEADERS } from "@/lib/security/headers";
import { enforceRateLimit } from "@/lib/security/rateLimit";
import { ConfigurationError } from "@/lib/config";

export async function proxy(request: NextRequest) {
  const applyHeaders = (response: NextResponse) => {
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      response.headers.set(key, value);
    }
    return response;
  };

  if (request.nextUrl.pathname.startsWith("/api/")) {
    try {
      const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
      const limit = await enforceRateLimit(`${ip}:${request.nextUrl.pathname}`);
      if (!limit.success) {
        return applyHeaders(NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 }));
      }
    } catch (error) {
      if (error instanceof ConfigurationError) {
        return applyHeaders(
          NextResponse.json(
            { error: error.message, missing: error.missing, failClosed: true },
            { status: 503 },
          ),
        );
      }
      return applyHeaders(NextResponse.json({ error: "Rate limiter failed closed." }, { status: 503 }));
    }
  }

  const protectedPath =
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/settings") ||
    request.nextUrl.pathname.startsWith("/authority");

  if (protectedPath && !request.cookies.get("vc_session")?.value) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return applyHeaders(NextResponse.redirect(login));
  }

  return applyHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
