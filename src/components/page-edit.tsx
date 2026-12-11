"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { clearFields, saveFields, useField } from "@/lib/copy"
import { clearDraft, readDraft, saveDraft } from "@/lib/drafts"
import type { Block } from "@/lib/blocks"
import { chromeFields } from "@/lib/chrome"
import type { CopyField } from "@/lib/copy-field"

type Blocks = { slug: string; body: Block[] }

type Registry = {
  fields: CopyField[]
  blocks?: Blocks
}

let registry: Registry | null = null
const listeners = new Set<() => void>()

function setRegistry(next: Registry | null) {
  registry = next
  listeners.forEach((listener) => listener())
}

export function RegisterPage({
  fields,
  blocks,
}: {
  fields: CopyField[]
  blocks?: Blocks
}) {
  const signature = JSON.stringify({ fields, blocks })

  useEffect(() => {
    const parsed = JSON.parse(signature) as {
      fields: CopyField[]
      blocks?: Blocks
    }
    const seen = new Set(parsed.fields.map((field) => field.id))
    setRegistry({
      fields: [
        ...parsed.fields,
        ...chromeFields.filter((field) => !seen.has(field.id)),
      ],
      blocks: parsed.blocks,
    })
    return () => setRegistry(null)
  }, [signature])

  return null
}

export function Copy({
  id,
  text,
  className,
}: {
  id: string
  text: string
  className?: string
}) {
  const value = useField(id, text)
  return <span className={className}>{value}</span>
}

export function YesterdaySentence({
  id,
  yesterday,
  className,
}: {
  id: string
  yesterday: string
  className?: string
}) {
  const phrase = useField(id, yesterday)
  const suffix = useField("phrase:yesterday-suffix", "is so yesterday.")
  return (
    <span className={className}>
      {phrase} {suffix}
    </span>
  )
}

export function TomorrowSentence({
  id,
  tomorrow,
  className,
}: {
  id: string
  tomorrow: string
  className?: string
}) {
  const phrase = useField(id, tomorrow)
  const suffix = useField("phrase:tomorrow-suffix", "is tomorrow.")
  return (
    <span className={className}>
      {phrase} {suffix}
    </span>
  )
}

function FieldList({
  fields,
  values,
  setValues,
  group,
}: {
  fields: CopyField[]
  values: string[]
  setValues: (update: (current: string[]) => string[]) => void
  group: string
}) {
  const listed = fields
    .map((field, index) => ({ field, index }))
    .filter((item) => item.field.group === group)
  if (listed.length === 0) return null
  return (
    <div className={group === "On every page" ? "mt-8" : undefined}>
      <p className="text-[10px] uppercase tracking-[0.28em] text-neutral-500">
        {group}
      </p>
      {listed.map(({ field, index }) => (
        <label key={field.id} className="mt-5 block">
          <span className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
            {field.label}
          </span>
          <textarea
            value={values[index] ?? ""}
            onChange={(event) => {
              const next = event.target.value
              setValues((current) =>
                current.map((value, valueIndex) =>
                  valueIndex === index ? next : value,
                ),
              )
            }}
            rows={field.rows ?? 2}
            className="mt-2 w-full border border-black px-3 py-2 text-base leading-7"
          />
        </label>
      ))}
    </div>
  )
}

export function EditButton() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState<CopyField[]>([])
  const [values, setValues] = useState<string[]>([])
  const [blocks, setBlocks] = useState<Block[]>([])
  const [blockSlug, setBlockSlug] = useState("")

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  function openEditor() {
    const current = registry
    if (!current) return
    setFields(current.fields)
    setValues(current.fields.map((field) => readField(field.id, field.text)))
    const slug = current.blocks?.slug ?? ""
    setBlockSlug(slug)
    const saved = slug ? readDraft(slug) : null
    setBlocks((saved ?? current.blocks?.body ?? []).map((block) => ({ ...block })))
    setOpen(true)
  }

  function restore() {
    clearFields(fields.map((field) => field.id))
    if (blockSlug) clearDraft(blockSlug)
    setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={openEditor}
        className="inline-flex h-11 items-center px-2 text-[11px] font-bold tracking-[0.16em] uppercase underline-offset-4 hover:text-pink hover:underline"
      >
        Edit
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[85vh] max-w-2xl flex-col gap-0 p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-neutral-200 px-5 py-4">
            <DialogTitle className="font-script text-4xl text-pink">
              Edit this page
            </DialogTitle>
            <DialogDescription>
              Change any line, then save. Your version stays in this browser.
            </DialogDescription>
          </DialogHeader>
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              const entries: Record<string, string> = {}
              const originals: Record<string, string> = {}
              fields.forEach((field, index) => {
                entries[field.id] = values[index] ?? ""
                originals[field.id] = field.text
              })
              saveFields(entries, originals)
              if (blockSlug) {
                const next = blocks
                  .map((block) => ({ ...block, text: block.text.trim() }))
                  .filter((block) => block.text.length > 0)
                const original = registry?.blocks?.body ?? []
                if (JSON.stringify(next) === JSON.stringify(original)) {
                  clearDraft(blockSlug)
                } else {
                  saveDraft(blockSlug, next)
                }
              }
              setOpen(false)
            }}
          >
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <FieldList
                fields={fields}
                values={values}
                setValues={setValues}
                group="This page"
              />
              {blocks.length > 0 ? (
                <div className="mt-8">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-neutral-500">
                    Story
                  </p>
                  {blocks.map((block, index) => (
                    <label key={index} className="mt-5 block">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-neutral-500">
                        {block.kind === "h"
                          ? "Heading"
                          : block.kind === "quote"
                            ? "Quote"
                            : "Paragraph"}
                      </span>
                      <textarea
                        value={block.text}
                        onChange={(event) => {
                          const next = event.target.value
                          setBlocks((current) =>
                            current.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, text: next } : item,
                            ),
                          )
                        }}
                        rows={block.kind === "p" ? 6 : 3}
                        className="mt-2 w-full border border-black px-3 py-2 text-base leading-7"
                      />
                    </label>
                  ))}
                </div>
              ) : null}
              <FieldList
                fields={fields}
                values={values}
                setValues={setValues}
                group="On every page"
              />
            </div>
            <div className="flex flex-wrap gap-3 border-t border-neutral-200 px-5 py-4">
              <button
                type="submit"
                className="h-11 bg-pink px-5 text-[12px] font-bold tracking-[0.2em] text-white uppercase"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-11 border-2 border-ink px-5 text-[12px] font-bold tracking-[0.2em] uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={restore}
                className="h-11 px-2 text-[12px] uppercase tracking-[0.2em] underline underline-offset-4"
              >
                Restore original
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

function readField(id: string, fallback: string) {
  if (typeof window === "undefined") return fallback
  try {
    const raw = localStorage.getItem("fasheek-copy")
    if (!raw) return fallback
    const map = JSON.parse(raw) as Record<string, unknown>
    const value = map[id]
    return typeof value === "string" ? value : fallback
  } catch {
    return fallback
  }
}
