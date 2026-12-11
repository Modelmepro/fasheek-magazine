import Image from "next/image"
import Link from "next/link"
import { Copy, TomorrowSentence, YesterdaySentence } from "@/components/page-edit"
import { Wordmark } from "@/components/wordmark"
import { edit, journal, stories, type Story } from "@/lib/content"
import { cn } from "@/lib/utils"

const tones = {
  pink: "text-pink",
  ink: "text-ink",
  teal: "text-teal",
}

function CoverLine({
  story,
  tone,
  align = "left",
  showDeck = true,
  size = "md",
  className,
}: {
  story: Story
  tone: keyof typeof tones
  align?: "left" | "right"
  showDeck?: boolean
  size?: "md" | "lg"
  className?: string
}) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className={cn(
        "block max-w-[9.5rem] [overflow-wrap:anywhere] sm:max-w-[15rem]",
        align === "right" && "ml-auto text-right",
        className,
      )}
    >
      <span className="block text-[10px] font-bold tracking-[0.26em] text-teal uppercase">
        {story.kicker}
      </span>
      <span
        className={cn(
          "display-rough mt-0.5 block font-display leading-[0.82]",
          size === "lg"
            ? "text-[clamp(1.35rem,4.4vw,2.15rem)]"
            : "text-[clamp(1.2rem,3.6vw,1.75rem)]",
          tones[tone],
        )}
      >
        <Copy id={`story:${story.slug}:tomorrow`} text={story.tomorrow} />
      </span>
      <span className="sr-only">
        <Copy id="phrase:tomorrow-suffix" text="is tomorrow." />
      </span>
      {showDeck ? (
        <span className="mt-1 line-clamp-2 block text-[12px] leading-snug font-medium text-ink sm:text-[13px]">
          <Copy id={`story:${story.slug}:deck`} text={story.deck} />
        </span>
      ) : null}
    </Link>
  )
}

function CoverHero({
  story,
  align = "left",
  showDeck = true,
  className,
}: {
  story: Story
  align?: "left" | "right"
  showDeck?: boolean
  className?: string
}) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className={cn(
        "block max-w-[16rem] [overflow-wrap:anywhere] sm:max-w-[20rem]",
        align === "right" && "ml-auto text-right",
        className,
      )}
    >
      <span className="block text-[10px] font-bold tracking-[0.26em] text-ink uppercase">
        {story.kicker}
      </span>
      <span className="mt-1 block font-serif text-sm leading-tight italic line-through decoration-pink decoration-2 sm:text-lg">
        <YesterdaySentence
          id={`story:${story.slug}:yesterday`}
          yesterday={story.yesterday}
        />
      </span>
      <span className="display-rough mt-1 block font-display text-[clamp(1.25rem,3.8vw,2rem)] leading-[0.82] text-pink">
        <TomorrowSentence id={`story:${story.slug}:tomorrow`} tomorrow={story.tomorrow} />
      </span>
      {showDeck ? (
        <span className="mt-2 line-clamp-3 hidden text-sm leading-snug text-ink lg:block">
          <Copy id={`story:${story.slug}:deck`} text={story.deck} />
        </span>
      ) : null}
      <span className="mt-2 inline-block border-b-2 border-pink pb-0.5 text-[10px] font-bold tracking-[0.2em] text-pink uppercase">
        <Copy id="home:read-story" text="Read the story" />
      </span>
    </Link>
  )
}

function ColumnBadge({ className }: { className?: string }) {
  return (
    <Link
      href="/letter"
      aria-label={`${edit.kicker}. ${edit.selfLove.line}`}
      className={cn("block w-fit -rotate-6", className)}
    >
      <span className="flex size-[5.4rem] flex-col items-center justify-center rounded-full bg-teal-bright px-2 text-center text-white shadow-[3px_4px_0_#1a1214] lg:size-32">
        <span className="text-[10px] font-bold tracking-[0.18em] uppercase">{edit.kicker}</span>
        <span className="font-display text-[1.25rem] leading-[0.84] lg:text-3xl">
          The
          <br />
          column
        </span>
      </span>
      <span className="sr-only">
        <Copy id="home:column-line" text={edit.selfLove.line} />
      </span>
    </Link>
  )
}

export function IssueCover({
  feature,
  column = false,
}: {
  feature?: Story
  column?: boolean
} = {}) {
  const featured = feature ?? stories[0]
  const rest = stories.filter((story) => story.slug !== featured?.slug)
  const fruit = rest[0]
  const hats = rest[1]
  const vest = rest[2]
  const cover = featured
  if (!cover || !fruit || !hats || !vest) return null

  return (
    <section className="relative overflow-x-clip bg-studio text-ink">
      <div className="flex items-start justify-between px-4 pt-3 text-[10px] font-bold tracking-[0.22em] uppercase sm:px-8 sm:pt-4 sm:text-[11px]">
        <p>
          <Copy id="masthead:issue" text={journal.issue} />
        </p>
        <p>
          <Copy id="masthead:date" text={journal.dateLabel} />
        </p>
      </div>

      <div className="relative z-20 px-3 text-center">
        <Link href="/" aria-label={journal.name} className="inline-block max-w-full">
          <Wordmark size="hero" hideSub />
        </Link>
      </div>

      <div className="relative z-10 mx-auto -mt-3 flex w-full justify-center px-1 lg:mt-4">
        <div
          className="relative"
          style={{
            width: `min(100vw - 0.5rem, calc((100svh - 16.5rem) * ${cover.imageWidth / cover.imageHeight}), 42rem)`,
          }}
        >
          <Image
            src={cover.image}
            alt={cover.imageAlt}
            width={cover.imageWidth}
            height={cover.imageHeight}
            priority
            sizes="(min-width: 1024px) 42rem, 100vw"
            className="block h-auto w-full"
          />
          <div className="pointer-events-none absolute inset-0">
            {column ? (
              <Link
                href="/letter"
                className="pointer-events-auto absolute right-[2%] bottom-[19%] w-[46%] max-w-none text-right"
              >
                <span className="block text-[10px] font-bold tracking-[0.26em] text-teal uppercase">
                  {edit.kicker}
                </span>
                <span className="mt-1 block font-script text-[clamp(1.35rem,5vw,2rem)] leading-[0.9] text-pink">
                  <Copy id="home:column-line" text={edit.selfLove.line} />
                </span>
              </Link>
            ) : (
              <CoverHero
                story={cover}
                align="right"
                showDeck={false}
                className="pointer-events-auto absolute right-[2%] bottom-[19%] w-[46%] max-w-none"
              />
            )}
          </div>
        </div>
      </div>

      {!feature ? (
        <nav
          aria-label="Also in this issue"
          className="mx-auto mt-6 max-w-5xl border-t-2 border-pink/40 px-4 py-5 sm:px-8"
        >
          <p className="text-center text-[10px] font-bold tracking-[0.26em] text-teal uppercase">
            Also in this issue
          </p>
          <div className="mt-4 grid grid-cols-2 items-center gap-4 text-center sm:grid-cols-4">
            <CoverLine story={fruit} tone="pink" showDeck={false} className="mx-auto" />
            <CoverLine story={hats} tone="ink" showDeck={false} className="mx-auto" />
            <div className="flex justify-center">
              <ColumnBadge />
            </div>
            <CoverLine story={vest} tone="ink" showDeck={false} className="mx-auto" />
          </div>
        </nav>
      ) : null}
    </section>
  )
}
