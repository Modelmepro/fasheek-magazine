import { Copy } from "@/components/page-edit"
import { Wordmark } from "@/components/wordmark"
import { journal } from "@/lib/public-journal"

export function SiteFooter() {
  return (
    <footer className="border-t-[3px] border-teal bg-paper text-ink">
      <div className="h-1.5 bg-pink" />
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-6">
        <Wordmark size="md" />
        <p className="mt-5 font-script text-3xl leading-tight text-pink sm:text-4xl">
          <Copy id="footer:tagline" text="High fashion. Styled forward." />
        </p>
        <ul className="mt-8 space-y-1 text-sm text-ink">
          <li>
            <Copy id="footer:editor" text={`Editor-in-chief, ${journal.editor}`} />
          </li>
          <li>
            <Copy
              id="footer:creative"
              text={`Creative director, ${journal.creativeDirector}`}
            />
          </li>
          <li>
            <Copy
              id="footer:fashion"
              text={`Fashion director, ${journal.fashionDirector}`}
            />
          </li>
        </ul>
        <p className="mx-auto mt-10 max-w-xl text-xs leading-relaxed text-ink/80">
          <Copy
            id="footer:credits"
            text="Color and fruit photographs via Unsplash and Pexels. The hat photograph was made for this issue. Runway film via Mixkit. Yacht film via Pexels. The people pictured are models in those photographs, not staff of this magazine."
          />
        </p>
        <p className="mt-6 text-[10px] font-bold tracking-[0.28em] text-teal uppercase">
          <Copy
            id="footer:volume"
            text={`${journal.volume} · ${journal.dateLabel} · Paris`}
          />
        </p>
        <p className="mt-3 text-[10px] tracking-wide text-ink/80">
          <Copy id="footer:publication" text="A Model Me Pro LLC publication" />
        </p>
      </div>
    </footer>
  )
}
