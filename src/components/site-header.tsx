"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Menu, Search, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Copy, EditButton } from "@/components/page-edit"
import { Wordmark } from "@/components/wordmark"
import { journal, pages } from "@/lib/public-journal"
import { useSubscriber } from "@/lib/subscriber"
import { SubscribeOffer } from "@/components/subscribe-offer"
import { cn } from "@/lib/utils"

const links = pages

function navClass(active: boolean) {
  return cn(
    "font-display text-lg tracking-wide text-ink underline-offset-4 hover:text-pink",
    active && "text-pink",
  )
}

export function SiteHeader() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-pink bg-paper text-ink">
      <div className="flex items-center justify-between px-4 pt-2 text-[10px] font-bold tracking-[0.24em] text-teal uppercase sm:px-8">
        <p>
          <Copy id="masthead:date" text={journal.dateLabel} />
        </p>
        <p className="hidden sm:block">
          <Copy id="masthead:issue" text={journal.issue} />
        </p>
        <p className="sm:hidden">
          <Copy id="masthead:volume" text={journal.volume} />
        </p>
      </div>
      <Link href="/" aria-label={journal.name} className="block px-3 py-1 text-center">
        <Wordmark />
      </Link>
      <nav className="grid grid-cols-[1fr_auto_1fr] items-center border-t border-teal/30 px-3 py-1 sm:px-6">
        <div className="justify-self-start">
          <MenuDialog />
        </div>
        <div className="hidden items-center justify-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={navClass(
                pathname === link.href ||
                  pathname.startsWith(`${link.href}/`),
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="col-start-3 flex items-center justify-end gap-1 justify-self-end sm:gap-3">
          <EditButton />
          <SearchDialog />
          <SubscribeButton />
        </div>
      </nav>
    </header>
  )
}

function SubscribeButton() {
  const { subscriber } = useSubscriber()
  const [open, setOpen] = useState(false)

  if (subscriber) {
    return (
      <span className="text-[11px] font-bold tracking-[0.16em] text-teal uppercase">
        Subscribed
      </span>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-9 items-center bg-pink px-3 text-[10px] font-bold tracking-[0.2em] text-white uppercase hover:bg-pink-deep">
        Subscribe
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 sm:max-w-lg">
        <DialogHeader className="sr-only">
          <DialogTitle>Subscribe</DialogTitle>
          <DialogDescription>
            Subscribe to keep reading the long stories.
          </DialogDescription>
        </DialogHeader>
        <SubscribeOffer onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function MenuDialog() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="inline-flex size-11 items-center justify-center md:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </DialogTrigger>
      <DialogContent
        className="top-0 left-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 rounded-none border-0 p-8 sm:max-w-none"
        showCloseButton={false}
      >
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle>
            <Wordmark size="sm" />
          </DialogTitle>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex size-11 items-center justify-center"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Sections of the journal
        </DialogDescription>
        <nav className="mt-10 flex flex-col gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "font-display text-6xl leading-none text-ink",
                (pathname === link.href ||
                  pathname.startsWith(`${link.href}/`)) &&
                  "text-pink",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </DialogContent>
    </Dialog>
  )
}

function SearchDialog() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<{ kicker: string; href: string }[]>([])

  useEffect(() => {
    const needle = query.trim()
    if (!needle) {
      setResults([])
      return
    }
    let cancel = false
    const timer = window.setTimeout(() => {
      void fetch(`/api/search?q=${encodeURIComponent(needle)}`)
        .then((response) => response.json())
        .then((data: { results?: { kicker: string; href: string }[] }) => {
          if (cancel) return
          setResults(Array.isArray(data.results) ? data.results : [])
        })
        .catch(() => {
          if (!cancel) setResults([])
        })
    }, 150)
    return () => {
      cancel = true
      window.clearTimeout(timer)
    }
  }, [query])

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery("")
      }}
    >
      <DialogTrigger
        className="inline-flex h-11 items-center gap-2 px-2 text-[11px] font-bold tracking-[0.16em] uppercase hover:text-pink"
        aria-label="Search the issue"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search</span>
      </DialogTrigger>
      <DialogContent className="max-w-xl gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle className="font-script text-4xl text-pink">
            Search the issue
          </DialogTitle>
          <DialogDescription>
            The stories in <Copy id="masthead:issue" text={journal.issue} />.
          </DialogDescription>
        </DialogHeader>
        <div className="px-5 py-4">
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="I, II, III, VI…"
            aria-label="Search"
            className="h-11 rounded-none px-3 text-base"
          />
        </div>
        <div className="max-h-80 overflow-y-auto border-t border-border">
          {query.trim() && results.length === 0 ? (
            <p className="px-5 py-8 text-center font-script text-3xl text-pink">
              Nothing under that name.
            </p>
          ) : (
            <ul>
              {results.map((hit) => (
                <li key={hit.href} className="border-b border-border">
                  <Link
                    href={hit.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between gap-4 px-5 py-3 hover:bg-muted"
                  >
                    <span className="font-display text-4xl text-pink">
                      {hit.kicker}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
