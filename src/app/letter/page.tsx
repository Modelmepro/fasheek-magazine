import type { Metadata } from "next"
import { ColumnEssay } from "@/components/column-essay"
import { IssueCover } from "@/components/issue-cover"
import { LockedColumn } from "@/components/locked-column"
import { RegisterPage } from "@/components/page-edit"
import { edit, letterParts, stories } from "@/lib/content"
import { letterFields } from "@/lib/fields"

export const metadata: Metadata = {
  title: edit.title,
  description: edit.standfirst,
}

export default function LetterPage() {
  const { preview } = letterParts()
  return (
    <main>
      <RegisterPage fields={letterFields} />
      <IssueCover feature={stories[0]} column />
      <div className="border-t-4 border-pink bg-blush">
        <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
          <ColumnEssay blocks={preview} />
          <LockedColumn />
        </div>
      </div>
    </main>
  )
}
