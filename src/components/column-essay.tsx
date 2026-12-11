import { Copy } from "@/components/page-edit"
import type { ColumnBlock } from "@/lib/blocks"

export function ColumnEssay({ blocks }: { blocks: ColumnBlock[] }) {
  return (
    <>
      {blocks.map((block, index) =>
        block.kind === "h" ? (
          <h2
            key={block.id}
            className={
              index === 0
                ? "mt-4 text-center font-serif text-5xl leading-[0.95] text-ink md:text-7xl"
                : "mt-16 border-t-4 border-teal pt-12 font-serif text-4xl leading-tight text-pink italic md:text-5xl"
            }
          >
            <Copy id={block.id} text={block.text} />
          </h2>
        ) : (
          <p
            key={block.id}
            className={
              block.id === "letter:p-routine" || block.id === "letter:p-choose"
                ? "mt-8 font-script text-3xl leading-tight text-pink md:text-4xl"
                : block.id === "letter:p-silence"
                  ? "mt-8 text-lg leading-8 text-ink first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-pink"
                  : "mt-6 text-lg leading-8 text-ink"
            }
          >
            <Copy id={block.id} text={block.text} />
          </p>
        ),
      )}
    </>
  )
}
