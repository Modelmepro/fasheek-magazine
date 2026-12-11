import { accessCookieHeader, secureRequest } from "@/lib/access-cookie"
import { allowsWrite } from "@/lib/request-guard"
import { accessForSession, stripeConfigured } from "@/lib/stripe-billing"

export async function POST(request: Request) {
  if (!allowsWrite(request)) {
    return Response.json({ error: "That request was refused." }, { status: 403 })
  }
  if (!stripeConfigured()) {
    return Response.json(
      { error: "Stripe is not connected yet." },
      { status: 503 },
    )
  }

  let sessionId = ""
  try {
    const body = (await request.json()) as { sessionId?: unknown }
    if (typeof body.sessionId === "string") sessionId = body.sessionId
  } catch {
    sessionId = ""
  }
  if (!sessionId.startsWith("cs_")) {
    return Response.json({ error: "That checkout could not be confirmed." }, { status: 400 })
  }

  try {
    const access = await accessForSession(sessionId)
    if (!access) {
      return Response.json(
        { error: "That subscription is not active." },
        { status: 402 },
      )
    }
    const headers = new Headers()
    const cookie = accessCookieHeader(access.customerId, secureRequest(request))
    if (cookie) headers.set("Set-Cookie", cookie)
    return Response.json(access, { headers })
  } catch {
    return Response.json(
      { error: "That checkout could not be confirmed." },
      { status: 502 },
    )
  }
}
