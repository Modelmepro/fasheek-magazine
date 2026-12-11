"use client"

import { useState } from "react"
import { useSubscriber, type Plan } from "@/lib/subscriber"

const plans: { id: Plan; label: string; price: string; period: string }[] = [
  { id: "month", label: "Monthly", price: "$2.99", period: "/month" },
  { id: "year", label: "Annual", price: "$23", period: "/year" },
]

export function SubscribeOffer(_props: { onDone?: () => void } = {}) {
  const { subscriber } = useSubscriber()
  const [pending, setPending] = useState<Plan | null>(null)
  const [error, setError] = useState("")

  async function manageBilling() {
    setError("")
    setPending("month")
    try {
      const response = await fetch("/api/billing/portal", { method: "POST" })
      const data = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !data.url?.startsWith("https://billing.stripe.com/")) {
        setError(data.error ?? "Billing could not be opened.")
        setPending(null)
        return
      }
      window.location.assign(data.url)
    } catch {
      setError("Billing could not be opened.")
      setPending(null)
    }
  }

  if (subscriber) {
    return (
      <div className="px-6 py-10 text-center">
        <p className="text-[11px] font-bold tracking-[0.22em] text-teal uppercase">Subscribed</p>
        <p className="mt-3 font-script text-4xl text-pink">
          You’re in, {subscriber.name.split(" ")[0]}.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The long reads are open in this browser. Invoices and cancellation
          are in Stripe.
        </p>
        <button
          type="button"
          disabled={pending !== null}
          onClick={() => void manageBilling()}
          className="mt-6 h-11 border-2 border-ink bg-pink px-5 text-[12px] font-bold tracking-[0.2em] text-white uppercase disabled:opacity-50"
        >
          Manage billing
        </button>
        {error ? <p className="mx-auto mt-4 max-w-sm text-sm">{error}</p> : null}
      </div>
    )
  }

  async function checkout(plan: Plan) {
    setError("")
    setPending(plan)
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan }),
      })
      const data = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !data.url?.startsWith("https://checkout.stripe.com/")) {
        setError(data.error ?? "Checkout could not be opened.")
        setPending(null)
        return
      }
      window.location.assign(data.url)
    } catch {
      setError("Checkout could not be opened.")
      setPending(null)
    }
  }

  return (
    <div className="px-6 py-12 text-center sm:px-10">
      <p className="text-[11px] font-bold tracking-[0.32em] text-teal uppercase">Subscription</p>
      <h2 className="mt-3 font-script text-4xl leading-[1.05] text-pink sm:text-6xl">
        Subscribe to continue reading.
      </h2>
      <p className="mx-auto mt-4 max-w-md text-center text-base leading-relaxed">
        The opening of a story is free. The rest of the long read is for
        subscribers.
      </p>

      <div className="mx-auto mt-10 max-w-sm border-4 border-ink bg-paper text-left shadow-[6px_6px_0_#ff3b8d]">
        <p className="border-b-4 border-ink bg-teal-bright px-4 py-3 text-center text-[10px] font-bold tracking-[0.28em] text-white uppercase">
          All access · Digital
        </p>
        {plans.map((option, index) => (
          <div
            key={option.id}
            className={index > 0 ? "border-t-2 border-pink/50 px-4 py-5" : "px-4 py-5"}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-display text-2xl text-ink">{option.label}</p>
              <p className="font-display text-3xl text-pink">
                {option.price}
                <span className="text-base">{option.period}</span>
              </p>
            </div>
            <button
              type="button"
              disabled={pending !== null}
              onClick={() => checkout(option.id)}
              className="mt-4 h-12 w-full bg-pink text-[12px] font-bold tracking-[0.2em] text-white uppercase hover:bg-pink-deep disabled:opacity-50"
            >
              {pending === option.id ? "Opening Stripe" : "Subscribe"}
            </button>
          </div>
        ))}
        <p className="border-t-2 border-pink/50 px-4 py-4 text-center text-sm leading-relaxed text-ink">
          After checkout, the long reads stay open in this browser.
        </p>
      </div>
      {error ? <p className="mx-auto mt-4 max-w-sm text-sm">{error}</p> : null}
    </div>
  )
}
