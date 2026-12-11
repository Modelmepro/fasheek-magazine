import { allowsWrite, publicOrigin } from "@/lib/request-guard"
import { isPlan, startCheckout, stripeConfigured } from "@/lib/stripe-billing"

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

  let plan: unknown
  let requestId = ""
  try {
    const body = (await request.json()) as { plan?: unknown; requestId?: unknown }
    plan = body.plan
    if (typeof body.requestId === "string" && /^[A-Za-z0-9_-]{8,80}$/.test(body.requestId)) {
      requestId = body.requestId
    }
  } catch {
    return Response.json({ error: "Choose a plan." }, { status: 400 })
  }
  if (!isPlan(plan)) {
    return Response.json({ error: "Choose a plan." }, { status: 400 })
  }

  try {
    const url = await startCheckout(plan, publicOrigin(request), requestId || undefined)
    return Response.json({ url })
  } catch {
    return Response.json(
      { error: "Checkout could not be opened." },
      { status: 502 },
    )
  }
}
