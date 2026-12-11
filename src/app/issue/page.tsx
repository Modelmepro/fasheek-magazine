import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { GatedReading } from "@/components/gated-reading"
import { IssueCover } from "@/components/issue-cover"
import {
  Copy,
  RegisterPage,
  TomorrowSentence,
  YesterdaySentence,
} from "@/components/page-edit"
import { journal, stories } from "@/lib/content"
import { issueFields } from "@/lib/fields"

export const metadata: Metadata = {
  title: journal.issue,
  description: `Long styling reads. ${journal.name}, ${journal.dateLabel}.`,
}

export default function IssuePage() {
  return (
    <main>
      <RegisterPage fields={issueFields(stories)} />
      <IssueCover />
      <header className="mx-auto max-w-3xl border-b-4 border-pink bg-blush px-5 py-12 text-center sm:px-6">
        <p className="text-[11px] font-bold tracking-[0.32em] text-teal uppercase">
          <Copy id="issue:kicker" text={`${journal.dateLabel} · ${journal.volume}`} />
        </p>
        <h1 className="mt-4 font-display text-6xl leading-[0.86] text-pink md:text-8xl">
          <span className="display-rough block">
            <Copy id="issue:title-a" text="The reads." />
          </span>
          <span className="mt-2 block font-script text-5xl text-ink md:text-7xl">
            <Copy id="issue:title-b" text="Nothing else." />
          </span>
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-ink">
          <Copy
            id="issue:deck"
            text="I, then II, then III, then VI. Each story opens on a photograph and stays with the styling long enough to use."
          />
        </p>
      </header>
      <GatedReading>
      <ol className="bg-blush px-5 pb-16 sm:px-6">
        {stories.map((story) => (
          <li key={story.slug} className="border-t-2 border-pink/50">
            <Link
              href={`/stories/${story.slug}`}
              className="grid gap-6 py-8 md:grid-cols-[8rem_14rem_1fr] md:items-center"
            >
              <p className="font-display text-6xl text-pink">
                {story.kicker}
              </p>
              <div className="relative aspect-[3/4] overflow-hidden bg-studio">
                <Image
                  src={story.image}
                  alt={story.imageAlt}
                  fill
                  unoptimized={story.imageFit === "contain"}
                  sizes="224px"
                  className="object-contain"
                />
              </div>
              <div>
                <p className="text-ink/50 line-through decoration-pink decoration-2">
                  <YesterdaySentence
                    id={`story:${story.slug}:yesterday`}
                    yesterday={story.yesterday}
                  />
                </p>
                <h2 className="display-rough mt-1 font-display text-4xl leading-[0.86] text-pink">
                  <TomorrowSentence
                    id={`story:${story.slug}:tomorrow`}
                    tomorrow={story.tomorrow}
                  />
                </h2>
                <p className="mt-3 max-w-xl leading-relaxed">
                  <Copy id={`story:${story.slug}:deck`} text={story.deck} />
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ol>
      </GatedReading>
    </main>
  )
}
