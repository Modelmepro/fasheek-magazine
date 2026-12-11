import { customerFromRequest } from "@/lib/access-cookie"
import { allowsWrite } from "@/lib/request-guard"
import {
  getStory,
  letterParts,
  storyRemainder,
} from "@/lib/content"
import { accessForCustomer, stripeConfigured } from "@/lib/stripe-billing"

export async function POST(request: Request) {
  if (!allowsWrite(request)) {
    return Response.json({ error: "That request was refused." }, { status: 403 })
  }
  if (!stripeConfigured()) {
    return Response.json({ error: "Stripe is not connected yet." }, { status: 503 })
  }

  let kind = ""
  let slug = ""
  try {
    const body = (await request.json()) as { kind?: unknown; slug?: unknown }
    if (typeof body.kind === "string") kind = body.kind
    if (typeof body.slug === "string") slug = body.slug
  } catch {
    return Response.json({ error: "Choose a read." }, { status: 400 })
  }
  if (kind !== "story" && kind !== "letter") {
    return Response.json({ error: "Choose a read." }, { status: 400 })
  }

  const customerId = customerFromRequest(request)
  if (!customerId) {
    return Response.json({ error: "That subscription is not active." }, { status: 401 })
  }

  try {
    const access = await accessForCustomer(customerId)
    if (!access) {
      return Response.json({ error: "That subscription is not active." }, { status: 401 })
    }
  } catch {
    return Response.json({ error: "The subscription could not be checked." }, { status: 502 })
  }

  if (kind === "letter") {
    const { remainder, signoff } = letterParts()
    return Response.json({ blocks: remainder, signoff })
  }

  const story = getStory(slug)
  if (!story) return Response.json({ error: "That story is not in this issue." }, { status: 404 })
  return Response.json({ blocks: storyRemainder(story.body) })
}
