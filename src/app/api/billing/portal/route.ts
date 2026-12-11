import { customerFromRequest } from "@/lib/access-cookie"
import { allowsWrite, publicOrigin } from "@/lib/request-guard"
import { accessForCustomer, startPortal, stripeConfigured } from "@/lib/stripe-billing"

export async function POST(request: Request) {
  if (!allowsWrite(request)) {
    return Response.json({ error: "That request was refused." }, { status: 403 })
  }
  if (!stripeConfigured()) {
    return Response.json({ error: "Stripe is not connected yet." }, { status: 503 })
  }

  const customerId = customerFromRequest(request)
  if (!customerId) {
    return Response.json({ error: "Subscribe before managing billing." }, { status: 401 })
  }

  try {
    const access = await accessForCustomer(customerId)
    if (!access) {
      return Response.json({ error: "That subscription is not active." }, { status: 402 })
    }
    const url = await startPortal(access.customerId, publicOrigin(request))
    return Response.json({ url })
  } catch {
    return Response.json({ error: "Billing could not be opened." }, { status: 502 })
  }
}
