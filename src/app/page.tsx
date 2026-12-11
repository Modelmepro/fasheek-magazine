import Image from "next/image"
import Link from "next/link"
import { GatedReading } from "@/components/gated-reading"
import { IssueCover } from "@/components/issue-cover"
import { JsonLd } from "@/components/json-ld"
import {
  Copy,
  RegisterPage,
  TomorrowSentence,
  YesterdaySentence,
} from "@/components/page-edit"
import { edit, journal, stories } from "@/lib/content"
import { homeFields } from "@/lib/fields"

const rest = stories.slice(1)

export default function HomePage() {
  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Periodical",
          name: journal.name,
          description: journal.description,
          datePublished: journal.datePublished,
          publisher: { "@type": "Organization", name: journal.name },
          hasPart: {
            "@type": "PublicationIssue",
            name: journal.issue,
            datePublished: journal.datePublished,
            issueNumber: "4",
          },
        }}
      />
      <RegisterPage fields={homeFields(stories)} />

      <IssueCover />

      <GatedReading>
      <section className="border-t-4 border-pink bg-studio">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
          <p className="text-center text-[11px] font-bold tracking-[0.32em] text-teal uppercase">
            <Copy id="home:film-kicker" text="Film" />
          </p>
          <h2 className="mt-3 text-center font-script text-5xl leading-[0.9] text-pink md:text-7xl">
            <Copy id="home:film-title" text="The runway, then the yacht." />
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <figure>
              <video
                className="aspect-video w-full border-4 border-ink bg-ink"
                src="/videos/runway.mp4"
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
              <figcaption className="mt-4 font-script text-3xl leading-tight text-pink">
                <Copy id="home:runway-title" text="Models on the runway" />
              </figcaption>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                <Copy
                  id="home:runway-text"
                  text="A catwalk in white against a red ground. Press play for the sound, or leave it running."
                />
              </p>
            </figure>
            <figure>
              <video
                className="aspect-video w-full border-4 border-ink bg-ink"
                src="/videos/yacht.mp4"
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
              <figcaption className="mt-4 font-script text-3xl leading-tight text-pink">
                <Copy id="home:yacht-title" text="Champagne on the yacht" />
              </figcaption>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                <Copy
                  id="home:yacht-text"
                  text="A glass on the water, late light, the boat moving under it."
                />
              </p>
            </figure>
          </div>
        </div>
      </section>

      {rest.map((story) => (
        <section key={story.slug} className="relative overflow-x-clip border-t-4 border-pink bg-studio">
          <div className="px-4 pt-4 text-center">
            <p className="font-script text-5xl leading-none text-pink sm:text-7xl">fasheek</p>
          </div>
          <Link href={`/stories/${story.slug}`} className="relative mx-auto block w-fit max-w-full">
            <Image
              src={story.image}
              alt={story.imageAlt}
              width={story.imageWidth}
              height={story.imageHeight}
              sizes="100vw"
              className="mx-auto h-auto max-h-[calc(100svh-12rem)] w-auto max-w-full"
            />
            <span className="absolute top-[18%] left-[4%] max-w-[40%] text-left">
              <span className="block text-[10px] font-bold tracking-[0.26em] text-teal uppercase">
                {story.kicker}
              </span>
              <span className="display-rough mt-1 block font-display text-[clamp(1.6rem,6vw,3rem)] leading-[0.82] text-pink">
                <TomorrowSentence
                  id={`story:${story.slug}:tomorrow`}
                  tomorrow={story.tomorrow}
                />
              </span>
            </span>
            <span className="absolute right-[4%] bottom-[16%] max-w-[46%] text-right">
              <span className="block font-serif text-sm italic text-ink line-through decoration-pink decoration-2">
                <YesterdaySentence
                  id={`story:${story.slug}:yesterday`}
                  yesterday={story.yesterday}
                />
              </span>
              <span className="mt-2 inline-block border-b-2 border-pink pb-0.5 text-[10px] font-bold tracking-[0.2em] text-pink uppercase">
                <Copy id="home:read-story" text="Read the story" />
              </span>
            </span>
          </Link>
        </section>
      ))}

      <section className="border-t-4 border-pink bg-blush">
        <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-6 md:py-28">
          <p className="text-[11px] font-bold tracking-[0.32em] text-teal uppercase">
            {edit.kicker}
          </p>
          <h2 className="mt-4 font-script text-4xl leading-[1.05] text-pink sm:text-6xl">
            <Copy id="home:column-line" text={edit.selfLove.line} />
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink">
            <Copy id="letter:p-silence" text={edit.selfLove.paragraphs[0]} />
          </p>
          <Link
            href="/letter"
            className="mt-8 inline-block border-b-2 border-teal pb-1 text-[11px] font-bold tracking-[0.22em] text-teal uppercase"
          >
            <Copy id="home:read-column" text="Read the column" />
          </Link>
        </div>
      </section>
      </GatedReading>
    </main>
  )
}
