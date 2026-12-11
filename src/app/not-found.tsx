import Link from "next/link"
import { Copy, RegisterPage } from "@/components/page-edit"
import type { CopyField } from "@/lib/copy-field"

const fields: CopyField[] = [
  { id: "missing:kicker", label: "Label", text: "Missing page", group: "This page" },
  { id: "missing:title", label: "Headline", text: "This page was not set.", rows: 2, group: "This page" },
  {
    id: "missing:body",
    label: "Note",
    text: "The issue does not include that story. The current month is still on the table.",
    rows: 3,
    group: "This page",
  },
  { id: "missing:back", label: "Link", text: "Return to the cover", group: "This page" },
]

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <RegisterPage fields={fields} />
      <p className="text-[11px] font-bold tracking-[0.28em] text-teal uppercase">
        <Copy id="missing:kicker" text="Missing page" />
      </p>
      <h1 className="mt-4 font-script text-5xl text-pink">
        <Copy id="missing:title" text="This page was not set." />
      </h1>
      <p className="mt-4 text-muted-foreground">
        <Copy
          id="missing:body"
          text="The issue does not include that story. The current month is still on the table."
        />
      </p>
      <Link
        href="/"
        className="mt-8 inline-block border-b-2 border-pink pb-1 text-[11px] font-bold tracking-[0.2em] text-pink uppercase"
      >
        <Copy id="missing:back" text="Return to the cover" />
      </Link>
    </main>
  )
}
