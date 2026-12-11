"use client"

import type { ReactNode } from "react"
import { SubscribeOffer } from "@/components/subscribe-offer"
import { useSubscriber } from "@/lib/subscriber"

export function GatedReading({
  preview,
  children,
}: {
  preview?: ReactNode
  children: ReactNode
}) {
  const { subscriber } = useSubscriber()

  if (subscriber) {
    return (
      <>
        {preview}
        {children}
      </>
    )
  }

  return (
    <>
      {preview}
      <div className="border-t-4 border-pink bg-blush">
        <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
          <SubscribeOffer />
        </div>
      </div>
    </>
  )
}
