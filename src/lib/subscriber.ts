"use client"

import { useEffect, useSyncExternalStore } from "react"
import type { Plan, Subscriber } from "@/lib/subscriber-types"

const KEY = "fasheek-subscriber"
const EVENT = "fasheek-subscriber-change"
let verifiedEmail = ""

function emit() {
  window.dispatchEvent(new Event(EVENT))
}

export function saveSubscriber(value: Omit<Subscriber, "since"> & { since?: string }) {
  const next: Subscriber = {
    name: value.name.trim(),
    email: value.email.trim(),
    since: value.since ?? new Date().toISOString(),
    plan: value.plan,
    customerId: value.customerId,
  }
  verifiedEmail = next.email
  localStorage.setItem(KEY, JSON.stringify(next))
  emit()
}

export function clearSubscriber() {
  verifiedEmail = ""
  localStorage.removeItem(KEY)
  emit()
}

function parse(raw: string | null): Subscriber | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Subscriber
    if (!value.email || !value.name || !value.customerId) return null
    if (value.plan !== "month" && value.plan !== "year") return null
    return value
  } catch {
    return null
  }
}

export function useSubscriber() {
  const raw = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener(EVENT, onStoreChange)
      window.addEventListener("storage", onStoreChange)
      return () => {
        window.removeEventListener(EVENT, onStoreChange)
        window.removeEventListener("storage", onStoreChange)
      }
    },
    () => localStorage.getItem(KEY),
    () => null,
  )
  const subscriber = parse(raw)

  useEffect(() => {
    if (!subscriber || verifiedEmail === subscriber.email) return
    const email = subscriber.email
    verifiedEmail = email
    let cancel = false
    ;(async () => {
      const response = await fetch("/api/subscribe/status", { method: "POST" })
      if (cancel || response.status === 502) return
      const data = (await response.json()) as { active?: boolean }
      if (!data.active) clearSubscriber()
    })()
    return () => {
      cancel = true
    }
  }, [subscriber])

  return { subscriber }
}

export type { Plan, Subscriber }
