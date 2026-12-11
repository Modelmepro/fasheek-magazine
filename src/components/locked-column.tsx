"use client"

import { useEffect, useState } from "react"
import { ColumnEssay } from "@/components/column-essay"
import { Copy } from "@/components/page-edit"
import { SubscribeOffer } from "@/components/subscribe-offer"
import type { ColumnBlock } from "@/lib/blocks"
import { clearSubscriber, useSubscriber } from "@/lib/subscriber"

export function LockedColumn() {
  const { subscriber } = useSubscriber()
  const [open, setOpen] = useState<{ blocks: ColumnBlock[]; signoff: string } | null>(null)

  useEffect(() => {
    let cancel = false
    ;(async () => {
      const response = await fetch("/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "letter" }),
      })
      if (cancel) return
      if (!response.ok) {
        if (response.status === 401 || response.status === 402) clearSubscriber()
        setOpen(null)
        return
      }
      const data = (await response.json()) as { blocks?: ColumnBlock[]; signoff?: string }
      setOpen({
        blocks: Array.isArray(data.blocks) ? data.blocks : [],
        signoff: typeof data.signoff === "string" ? data.signoff : "",
      })
    })()
    return () => {
      cancel = true
    }
  }, [subscriber])

  if (open) {
    return (
      <>
        <ColumnEssay blocks={open.blocks} />
        {open.signoff ? (
          <p className="mt-10 text-[11px] font-bold tracking-[0.22em] text-teal uppercase">
            <Copy id="letter:signoff" text={open.signoff} />
          </p>
        ) : null}
      </>
    )
  }

  return (
    <div className="border-t-4 border-pink bg-blush">
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
        <SubscribeOffer />
      </div>
    </div>
  )
}
