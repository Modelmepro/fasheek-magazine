import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ArticleFallback } from "@/components/article-fallback"
import { IssueCover } from "@/components/issue-cover"
import { JsonLd } from "@/components/json-ld"
import { Copy, RegisterPage } from "@/components/page-edit"
import { StoryBody } from "@/components/story-body"
import {
  getStory,
  journal,
  neighborStories,
  stories,
  storyPreview,
  storyText,
  tomorrowLine,
  yesterdayLine,
} from "@/lib/content"
import { storyFields } from "@/lib/fields"

export function generateStaticParams() {
  return stories.map((story) => ({ slug: story.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const story = getStory(slug)
  if (!story) return { title: "Story" }
  const title = `${yesterdayLine(story.yesterday)} ${tomorrowLine(story.tomorrow)}`
  return {
    title,
    description: story.deck,
    openGraph: {
      title,
      description: story.deck,
      type: "article",
      images: [{ url: story.image, alt: story.imageAlt }],
    },
  }
}

export default function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<ArticleFallback />}>
      <StoryArticle params={params} />
    </Suspense>
  )
}

async function StoryArticle({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const story = getStory(slug)
  if (!story) notFound()
  const { previous, next } = neighborStories(story.slug)
  const words = storyText(story).split(/\s+/).length

  return (
    <article>
      <RegisterPage
        fields={storyFields(story, [
          "eyebrow",
          "yesterday",
          "tomorrow",
          "deck",
          "author",
          "caption",
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: `${yesterdayLine(story.yesterday)} ${tomorrowLine(story.tomorrow)}`,
          description: story.deck,
          datePublished: journal.datePublished,
          wordCount: words,
          author: { "@type": "Person", name: story.author },
          publisher: { "@type": "Organization", name: journal.name },
          image: story.image,
          isAccessibleForFree: true,
        }}
      />

      <IssueCover feature={story} />
      <div className="border-t-4 border-pink bg-blush">
        {story.caption ? (
          <p className="mx-auto max-w-xl px-5 pt-8 text-center font-script text-2xl leading-snug text-pink sm:px-10">
            <Copy id={`story:${story.slug}:caption`} text={story.caption} />
          </p>
        ) : null}
        <p className="pt-6 text-center text-[11px] font-bold tracking-[0.26em] text-teal uppercase">
          By <Copy id={`story:${story.slug}:author`} text={story.author} />
        </p>
        <div className="mx-auto max-w-[40rem] px-5 pt-6 pb-16 sm:px-6">
          <StoryBody slug={story.slug} preview={storyPreview(story.body)} />
        </div>
      </div>

      <nav className="mx-auto grid max-w-6xl gap-8 border-t-4 border-pink bg-blush px-5 py-14 sm:px-6 md:grid-cols-2">
        {previous ? (
          <Link href={`/stories/${previous.slug}`} className="group">
            <p className="text-[11px] font-bold tracking-[0.2em] text-teal uppercase">
              Previous
            </p>
            <p className="mt-2 font-display text-5xl leading-none text-pink group-hover:text-pink-deep">
              {previous.kicker}
            </p>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/stories/${next.slug}`} className="group md:text-right">
            <p className="text-[11px] font-bold tracking-[0.2em] text-teal uppercase">
              Next
            </p>
            <p className="mt-2 font-display text-5xl leading-none text-pink group-hover:text-pink-deep">
              {next.kicker}
            </p>
          </Link>
        ) : null}
      </nav>
    </article>
  )
}
