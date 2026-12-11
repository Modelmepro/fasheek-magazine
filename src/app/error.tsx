"use client"

import { Copy, RegisterPage } from "@/components/page-edit"
import { Button } from "@/components/ui/button"
import type { CopyField } from "@/lib/copy-field"

const fields: CopyField[] = [
  { id: "fault:kicker", label: "Label", text: "A fault in the form", group: "This page" },
  { id: "fault:title", label: "Headline", text: "The page did not hold.", rows: 2, group: "This page" },
  {
    id: "fault:body",
    label: "Note",
    text: "Something interrupted the issue. Try the page again.",
    rows: 3,
    group: "This page",
  },
  { id: "fault:retry", label: "Button", text: "Try again", group: "This page" },
]

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <RegisterPage fields={fields} />
      <p className="text-[11px] font-bold tracking-[0.28em] text-teal uppercase">
        <Copy id="fault:kicker" text="A fault in the form" />
      </p>
      <h1 className="mt-4 font-script text-5xl text-pink">
        <Copy id="fault:title" text="The page did not hold." />
      </h1>
      <p className="mt-4 text-muted-foreground">
        <Copy id="fault:body" text="Something interrupted the issue. Try the page again." />
      </p>
      <Button
        type="button"
        onClick={reset}
        className="mt-8 h-11 rounded-none px-6 text-[11px] tracking-[0.2em] uppercase"
      >
        <Copy id="fault:retry" text="Try again" />
      </Button>
    </main>
  )
}
