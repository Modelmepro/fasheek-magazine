import { createHmac, timingSafeEqual } from "node:crypto"

export const ACCESS_COOKIE = "fasheek_access"

function secret() {
  return process.env.STRIPE_SECRET_KEY ?? ""
}

function sign(customerId: string) {
  return createHmac("sha256", secret()).update(customerId).digest("base64url")
}

export function sealCustomer(customerId: string) {
  if (!secret() || !customerId.startsWith("cus_")) return ""
  return `${customerId}.${sign(customerId)}`
}

export function openCustomer(token: string | null | undefined) {
  if (!token || !secret()) return null
  const dot = token.lastIndexOf(".")
  if (dot <= 0) return null
  const customerId = token.slice(0, dot)
  const signature = token.slice(dot + 1)
  if (!customerId.startsWith("cus_")) return null
  const expected = sign(customerId)
  const actual = Buffer.from(signature)
  const wanted = Buffer.from(expected)
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null
  return customerId
}

export function accessCookieHeader(customerId: string, secure: boolean) {
  const value = sealCustomer(customerId)
  if (!value) return ""
  const parts = [
    `${ACCESS_COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=31536000",
  ]
  if (secure) parts.push("Secure")
  return parts.join("; ")
}

export function customerFromRequest(request: Request) {
  const header = request.headers.get("cookie") ?? ""
  const raw = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ACCESS_COOKIE}=`))
  if (!raw) return null
  const token = decodeURIComponent(raw.slice(ACCESS_COOKIE.length + 1))
  return openCustomer(token)
}

export function secureRequest(request: Request) {
  return new URL(request.url).protocol === "https:"
}
