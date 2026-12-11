import { applyStripeEvent, stripeConfigured } from "@/lib/stripe-billing"
import Stripe from "stripe"

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "That request was refused." }, { status: 403 })
  }
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripeConfigured() || !webhookSecret) {
    return Response.json({ error: "Stripe is not connected yet." }, { status: 503 })
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return Response.json({ error: "Missing signature." }, { status: 400 })
  }

  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = Stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch {
    return Response.json({ error: "Invalid signature." }, { status: 400 })
  }

  try {
    await applyStripeEvent(event)
  } catch {
    return Response.json({ error: "Event could not be applied." }, { status: 500 })
  }
  return Response.json({ received: true })
}
