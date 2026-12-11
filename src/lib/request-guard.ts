const devOrigins = ["http://127.0.0.1:3847", "http://localhost:3847"]

function configuredOrigin() {
  const value = process.env.APP_ORIGIN?.trim().replace(/\/$/, "")
  if (!value || !plainOrigin(value)) return null
  return value
}

function plainOrigin(value: string) {
  try {
    const url = new URL(value)
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.origin === value &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

function allowlist() {
  const origins = [...devOrigins]
  const configured = configuredOrigin()
  if (configured && !origins.includes(configured)) origins.push(configured)
  return origins
}

export function allowsWrite(request: Request) {
  const site = request.headers.get("sec-fetch-site")
  if (site) return site === "same-origin" || site === "none"
  const origin = request.headers.get("origin")
  return Boolean(origin && allowlist().includes(origin))
}

export function publicOrigin(request: Request) {
  const allowed = allowlist()
  const origin = request.headers.get("origin")
  if (origin && allowed.includes(origin)) return origin
  return configuredOrigin() ?? devOrigins[0]
}
