import { customerFromRequest } from "@/lib/access-cookie"
import { allowsWrite } from "@/lib/request-guard"
import { accessForCustomer, stripeConfigured } from "@/lib/stripe-billing"

export async function POST(request: Request) {
  if (!allowsWrite(request)) {
    return Response.json({ error: "That request was refused." }, { status: 403 })
  }
  if (!stripeConfigured()) {
    return Response.json({ active: false }, { status: 503 })
  }

  const customerId = customerFromRequest(request)
  if (!customerId) return Response.json({ active: false })

  try {
    const access = await accessForCustomer(customerId)
    return Response.json({ active: Boolean(access) })
  } catch {
    return Response.json({ error: "The subscription could not be checked." }, { status: 502 })
  }
}
