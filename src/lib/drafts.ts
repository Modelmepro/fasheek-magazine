"use client"

import { useSyncExternalStore } from "react"
import type { Block } from "@/lib/blocks"

const EVENT = "fasheek-draft-change"

function key(slug: string) {
  return `fasheek-draft:${slug}`
}

function emit() {
  window.dispatchEvent(new Event(EVENT))
}

export function saveDraft(slug: string, body: Block[]) {
  localStorage.setItem(key(slug), JSON.stringify(body))
  emit()
}

export function clearDraft(slug: string) {
  localStorage.removeItem(key(slug))
  emit()
}

export function readDraft(slug: string) {
  if (!slug || typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(key(slug))
    if (!raw) return null
    const value = JSON.parse(raw) as Block[]
    if (!Array.isArray(value)) return null
    return value
  } catch {
    return null
  }
}

export function useDraft(slug: string) {
  const raw = useSyncExternalStore(
    (onStoreChange) => {
      const notify = () => onStoreChange()
      window.addEventListener(EVENT, notify)
      window.addEventListener("storage", notify)
      return () => {
        window.removeEventListener(EVENT, notify)
        window.removeEventListener("storage", notify)
      }
    },
    () => localStorage.getItem(key(slug)),
    () => null,
  )
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Block[]
    if (!Array.isArray(value)) return null
    return value
  } catch {
    return null
  }
}
