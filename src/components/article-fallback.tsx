import { journal } from "@/lib/public-journal"

export function ArticleFallback() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 text-center">
      <p className="font-script text-5xl text-pink">{journal.name}</p>
      <p className="mt-4 font-display text-2xl text-teal">Setting the type…</p>
    </div>
  )
}
