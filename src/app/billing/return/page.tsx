"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { saveSubscriber } from "@/lib/subscriber"
import type { Plan } from "@/lib/subscriber-types"

function isPlan(value: unknown): value is Plan {
  return value === "month" || value === "year"
}

function Confirming() {
  const params = useSearchParams()
  const router = useRouter()
  const [error, setError] = useState("")

  useEffect(() => {
    const sessionId = params.get("session_id")
    if (!sessionId) {
      setError("This return link is missing the checkout.")
      return
    }
    let cancel = false
    ;(async () => {
      const response = await fetch("/api/checkout/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
      const data = (await response.json()) as {
        error?: string
        name?: string
        email?: string
        plan?: unknown
        customerId?: string
      }
      if (cancel) return
      if (
        !response.ok ||
        !data.name ||
        !data.email ||
        !data.customerId ||
        !isPlan(data.plan)
      ) {
        setError(data.error ?? "The subscription did not confirm.")
        return
      }
      saveSubscriber({
        name: data.name,
        email: data.email,
        plan: data.plan,
        customerId: data.customerId,
      })
      router.replace("/")
    })()
    return () => {
      cancel = true
    }
  }, [params, router])

  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-[11px] font-bold tracking-[0.32em] text-teal uppercase">Subscription</p>
      <h1 className="mt-4 font-script text-5xl text-pink">
        {error ? "The lock stayed shut." : "Opening the issue."}
      </h1>
      <p className="mt-4 text-ink">
        {error || "Stripe is confirming the subscription."}
      </p>
    </main>
  )
}

export default function BillingReturnPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-xl px-5 py-24 text-center">
          <h1 className="font-script text-5xl text-pink">Opening the issue.</h1>
        </main>
      }
    >
      <Confirming />
    </Suspense>
  )
}
