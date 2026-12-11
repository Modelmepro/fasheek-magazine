"use client"

import { useSyncExternalStore } from "react"

const EVENT = "fasheek-copy-change"
const KEY = "fasheek-copy"
const EMPTY: Record<string, string> = {}

let cachedRaw: string | null = null
let cachedMap: Record<string, string> = EMPTY

function parse(raw: string | null) {
  if (!raw) return EMPTY
  try {
    const value = JSON.parse(raw) as unknown
    if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY
    const map: Record<string, string> = {}
    for (const [id, text] of Object.entries(value)) {
      if (typeof text === "string") map[id] = text
    }
    return map
  } catch {
    return EMPTY
  }
}

function read() {
  const raw = localStorage.getItem(KEY)
  if (raw === cachedRaw) return cachedMap
  cachedRaw = raw
  cachedMap = parse(raw)
  return cachedMap
}

function emit() {
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onStoreChange: () => void) {
  const notify = () => onStoreChange()
  window.addEventListener(EVENT, notify)
  window.addEventListener("storage", notify)
  return () => {
    window.removeEventListener(EVENT, notify)
    window.removeEventListener("storage", notify)
  }
}

export function useCopyMap() {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export function useField(id: string, fallback: string) {
  const map = useCopyMap()
  const value = map[id]
  return typeof value === "string" ? value : fallback
}

export function saveFields(
  entries: Record<string, string>,
  originals: Record<string, string>,
) {
  const map = { ...read() }
  for (const [id, value] of Object.entries(entries)) {
    const next = value.trim()
    const original = (originals[id] ?? "").trim()
    if (next === original) delete map[id]
    else map[id] = next
  }
  const raw = JSON.stringify(map)
  localStorage.setItem(KEY, raw)
  cachedRaw = raw
  cachedMap = map
  emit()
}

export function clearFields(ids: string[]) {
  const map = { ...read() }
  for (const id of ids) delete map[id]
  const raw = JSON.stringify(map)
  localStorage.setItem(KEY, raw)
  cachedRaw = raw
  cachedMap = map
  emit()
}

export function hasFields(ids: string[]) {
  const map = read()
  return ids.some((id) => typeof map[id] === "string")
}
