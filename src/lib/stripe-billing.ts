import Stripe from "stripe"
import type { Plan } from "@/lib/subscriber-types"

const magazineTaxCode = "txcd_10303002"
const checkoutLabel = "fasheek-checkout-kpmqzwrt"

const lookupKeys: Record<Plan, string> = {
  month: "fasheek_digital_month",
  year: "fasheek_digital_year",
}

const amounts: Record<Plan, number> = {
  month: 299,
  year: 2300,
}

const intervals: Record<Plan, "month" | "year"> = {
  month: "month",
  year: "year",
}

let stripe: Stripe | null = null

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}

function client() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) throw new Error("Stripe is not connected.")
  stripe ??= new Stripe(key)
  return stripe
}

export function isPlan(value: unknown): value is Plan {
  return value === "month" || value === "year"
}

function productIdOf(price: Stripe.Price) {
  return typeof price.product === "string" ? price.product : price.product?.id
}

async function withMagazineTaxCode(productId: string) {
  const billing = client()
  const product = await billing.products.retrieve(productId)
  const current =
    typeof product.tax_code === "string" ? product.tax_code : product.tax_code?.id
  if (!current) {
    await billing.products.update(productId, { tax_code: magazineTaxCode })
  }
  return productId
}

async function priceFor(plan: Plan) {
  const billing = client()
  const existing = await billing.prices.list({
    lookup_keys: [lookupKeys[plan]],
    active: true,
    limit: 1,
  })
  const existingProduct = existing.data[0] ? productIdOf(existing.data[0]) : undefined
  if (existing.data[0] && existingProduct) {
    await withMagazineTaxCode(existingProduct)
    return existing.data[0].id
  }

  const siblingKey = plan === "month" ? lookupKeys.year : lookupKeys.month
  const sibling = await billing.prices.list({
    lookup_keys: [siblingKey],
    active: true,
    limit: 1,
  })
  const siblingProduct = sibling.data[0] ? productIdOf(sibling.data[0]) : undefined
  const product = siblingProduct
    ? await withMagazineTaxCode(siblingProduct)
    : (
        await billing.products.create({
          name: "Fasheek Magazine",
          description: "All access, digital.",
          tax_code: magazineTaxCode,
        })
      ).id

  const price = await billing.prices.create({
    product,
    currency: "usd",
    unit_amount: amounts[plan],
    recurring: { interval: intervals[plan] },
    lookup_key: lookupKeys[plan],
  })
  return price.id
}

export async function startCheckout(plan: Plan, origin: string, requestId?: string) {
  const billing = client()
  const session = await billing.checkout.sessions.create(
    {
      mode: "subscription",
      ui_mode: "hosted_page",
      line_items: [{ price: await priceFor(plan), quantity: 1 }],
      success_url: `${origin}/billing/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/`,
      automatic_tax: { enabled: true },
      integration_identifier: checkoutLabel,
      metadata: { plan },
      subscription_data: {
        billing_mode: { type: "flexible" },
        description: "Fasheek Magazine, all access, digital.",
        metadata: { plan },
      },
    },
    requestId ? { idempotencyKey: requestId } : undefined,
  )
  if (!session.url?.startsWith("https://checkout.stripe.com/")) {
    throw new Error("Checkout did not open.")
  }
  return session.url
}

async function portalConfiguration() {
  const billing = client()
  const listed = await billing.billingPortal.configurations.list({ limit: 20 })
  const existing = listed.data.find(
    (item) => item.active && item.metadata?.app === "fasheek",
  )
  if (existing) return existing.id
  const created = await billing.billingPortal.configurations.create({
    name: "Fasheek subscribers",
    metadata: { app: "fasheek" },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: "at_period_end" },
    },
  })
  return created.id
}

export async function startPortal(customerId: string, origin: string) {
  const billing = client()
  const session = await billing.billingPortal.sessions.create({
    customer: customerId,
    configuration: await portalConfiguration(),
    return_url: `${origin}/`,
  })
  if (!session.url?.startsWith("https://billing.stripe.com/")) {
    throw new Error("Portal did not open.")
  }
  return session.url
}

function subscriptionId(value: string | Stripe.Subscription | null | undefined) {
  if (!value) return ""
  return typeof value === "string" ? value : value.id
}

export async function applyStripeEvent(event: Stripe.Event) {
  const billing = client()
  switch (event.type) {
    case "checkout.session.completed": {
      const snapshot = event.data.object as Stripe.Checkout.Session
      const session = await billing.checkout.sessions.retrieve(snapshot.id)
      if (session.mode !== "subscription") return
      const subscription = subscriptionId(session.subscription)
      if (!subscription) throw new Error("Subscription missing.")
      await billing.subscriptions.retrieve(subscription)
      return
    }
    case "invoice.paid":
    case "invoice.payment_failed": {
      const snapshot = event.data.object as Stripe.Invoice
      const invoice = await billing.invoices.retrieve(snapshot.id)
      const subscription = subscriptionId(invoice.parent?.subscription_details?.subscription)
      if (subscription) await billing.subscriptions.retrieve(subscription)
      return
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const snapshot = event.data.object as Stripe.Subscription
      await billing.subscriptions.retrieve(snapshot.id)
      return
    }
    case "charge.refunded": {
      const snapshot = event.data.object as Stripe.Charge
      await billing.charges.retrieve(snapshot.id)
      return
    }
    case "charge.dispute.created": {
      const snapshot = event.data.object as Stripe.Dispute
      await billing.disputes.retrieve(snapshot.id)
      const charge = typeof snapshot.charge === "string" ? snapshot.charge : snapshot.charge.id
      await billing.charges.retrieve(charge)
      return
    }
    case "radar.early_fraud_warning.created": {
      const snapshot = event.data.object as Stripe.Radar.EarlyFraudWarning
      await billing.radar.earlyFraudWarnings.retrieve(snapshot.id)
      const charge = typeof snapshot.charge === "string" ? snapshot.charge : snapshot.charge.id
      await billing.charges.retrieve(charge)
      return
    }
    default:
      return
  }
}

export type Access = {
  name: string
  email: string
  plan: Plan
  customerId: string
}

function planFromPrice(price: Stripe.Price | null | undefined): Plan {
  if (price?.lookup_key === lookupKeys.year) return "year"
  if (price?.recurring?.interval === "year") return "year"
  return "month"
}

function isOpen(status: Stripe.Subscription.Status) {
  return status === "active" || status === "trialing"
}

export async function accessForCustomer(customerId: string): Promise<Access | null> {
  const billing = client()
  const customer = await billing.customers.retrieve(customerId)
  if (customer.deleted || !customer.email) return null
  const subscriptions = await billing.subscriptions.list({
    customer: customerId,
    status: "all",
    limit: 10,
    expand: ["data.items.data.price"],
  })
  const subscription = subscriptions.data.find((item) => isOpen(item.status))
  if (!subscription) return null
  const price = subscription.items.data[0]?.price
  return {
    name: customer.name?.trim() || customer.email,
    email: customer.email,
    plan: planFromPrice(price),
    customerId,
  }
}

export async function accessForSession(sessionId: string): Promise<Access | null> {
  const billing = client()
  const session = await billing.checkout.sessions.retrieve(sessionId)
  if (session.mode !== "subscription" || session.status !== "complete") return null
  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer?.id
  if (!customerId) return null
  return accessForCustomer(customerId)
}
