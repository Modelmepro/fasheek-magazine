"use client"

import { useEffect, useState } from "react"
import { SubscribeOffer } from "@/components/subscribe-offer"
import type { Block } from "@/lib/blocks"
import { clearSubscriber, useSubscriber } from "@/lib/subscriber"

function Blocks({ body }: { body: Block[] }) {
  const firstParagraph = body.findIndex((block) => block.kind === "p")
  return (
    <>
      {body.map((block, index) => {
        if (block.kind === "h") {
          return (
            <h2
              key={index}
              className="mt-14 border-t-4 border-pink pt-6 font-serif text-3xl leading-tight text-ink italic md:text-4xl"
            >
              {block.text}
            </h2>
          )
        }
        if (block.kind === "quote") {
          return (
            <blockquote
              key={index}
              className="my-14 border-y-4 border-teal bg-blush px-4 py-8 text-center font-serif text-3xl leading-tight text-ink italic md:text-4xl"
            >
              {block.text}
            </blockquote>
          )
        }
        const dropCap = index === firstParagraph
        return (
          <p
            key={index}
            className={
              dropCap
                ? "mt-8 text-lg leading-8 text-ink first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-pink"
                : "mt-6 text-lg leading-8 text-ink"
            }
          >
            {block.text}
          </p>
        )
      })}
    </>
  )
}

export function StoryBody({ slug, preview }: { slug: string; preview: Block[] }) {
  const { subscriber } = useSubscriber()
  const [rest, setRest] = useState<Block[] | null>(null)

  useEffect(() => {
    let cancel = false
    ;(async () => {
      const response = await fetch("/api/reading", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind: "story", slug }),
      })
      if (cancel) return
      if (!response.ok) {
        if (response.status === 401 || response.status === 402) clearSubscriber()
        setRest(null)
        return
      }
      const data = (await response.json()) as { blocks?: Block[] }
      setRest(Array.isArray(data.blocks) ? data.blocks : [])
    })()
    return () => {
      cancel = true
    }
  }, [slug, subscriber])

  if (rest) {
    return <Blocks body={[...preview, ...rest]} />
  }

  return (
    <div>
      <div className="relative max-h-[22rem] overflow-hidden">
        <Blocks body={preview} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-background/0 to-background" />
      </div>
      <div className="relative z-10 -mt-8">
        <SubscribeOffer />
      </div>
    </div>
  )
}
