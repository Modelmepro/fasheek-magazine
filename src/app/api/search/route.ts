import { searchJournal } from "@/lib/content"

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? ""
  if (query.trim().length > 80) {
    return Response.json({ results: [] })
  }
  const results = searchJournal(query).map((hit) => ({
    kicker: hit.kicker,
    href: hit.href,
  }))
  return Response.json({ results })
}
