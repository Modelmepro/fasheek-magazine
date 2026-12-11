import { edit, journal, letterLockId, type Story } from "@/lib/content"
import type { CopyField } from "@/lib/copy-field"

export type { CopyField }

const page = "This page"

export function storyFields(
  story: Story,
  keys: Array<"yesterday" | "tomorrow" | "deck" | "author" | "caption" | "eyebrow">,
): CopyField[] {
  return keys.map((key) => {
    if (key === "eyebrow") {
      return {
        id: `story:${story.slug}:eyebrow`,
        label: `${story.kicker} label`,
        text: `${story.kicker} · A long read`,
        group: page,
      }
    }
    const rows = key === "deck" || key === "caption" ? 5 : 2
    const label =
      key === "yesterday"
        ? "Yesterday"
        : key === "tomorrow"
          ? "Tomorrow"
          : key === "deck"
            ? "Deck"
            : key === "caption"
              ? "Caption"
              : "Author"
    return {
      id: `story:${story.slug}:${key}`,
      label: `${story.kicker} ${label.toLowerCase()}`,
      text: story[key],
      rows,
      group: page,
    }
  })
}

const letterPreview = edit.essay.slice(
  0,
  Math.max(edit.essay.findIndex((block) => block.id === letterLockId), 0),
)

export const letterFields: CopyField[] = [
  { id: "letter:kicker", label: "Label", text: edit.kicker, group: page },
  ...letterPreview.map((block, index) => ({
    id: block.id,
    label: block.kind === "h" ? "Heading" : `Paragraph ${index}`,
    text: block.text,
    rows: block.kind === "h" ? 2 : 6,
    group: page,
  })),
  {
    id: "letter:signoff",
    label: "Sign-off",
    text: `${journal.editor}, editor`,
    group: page,
  },
]

export const homeFields = (stories: Story[]): CopyField[] => {
  const [cover, ...rest] = stories
  const storyBits = [cover, ...rest].flatMap((story) =>
    storyFields(story, ["yesterday", "tomorrow", "deck"]),
  )
  return [
    ...storyBits,
    { id: "home:film-kicker", label: "Film label", text: "Film", group: page },
    {
      id: "home:film-title",
      label: "Film headline",
      text: "The runway, then the yacht.",
      rows: 2,
      group: page,
    },
    {
      id: "home:runway-title",
      label: "Runway title",
      text: "Models on the runway",
      rows: 2,
      group: page,
    },
    {
      id: "home:runway-text",
      label: "Runway caption",
      text: "A catwalk in white against a red ground. Press play for the sound, or leave it running.",
      rows: 3,
      group: page,
    },
    {
      id: "home:yacht-title",
      label: "Yacht title",
      text: "Champagne on the yacht",
      rows: 2,
      group: page,
    },
    {
      id: "home:yacht-text",
      label: "Yacht caption",
      text: "A glass on the water, late light, the boat moving under it.",
      rows: 3,
      group: page,
    },
    {
      id: "home:read-story",
      label: "Story link",
      text: "Read the story",
      group: page,
    },
    {
      id: "home:read-column",
      label: "Column link",
      text: "Read the column",
      group: page,
    },
    {
      id: "home:column-line",
      label: "Column line",
      text: edit.selfLove.line,
      rows: 2,
      group: page,
    },
    letterFields.find((field) => field.id === "letter:p-silence")!,
  ]
}

export const issueFields = (stories: Story[]): CopyField[] => [
  {
    id: "issue:kicker",
    label: "Label",
    text: `${journal.dateLabel} · ${journal.volume}`,
    group: page,
  },
  { id: "issue:title-a", label: "Headline", text: "The reads.", rows: 2, group: page },
  {
    id: "issue:title-b",
    label: "Headline, second line",
    text: "Nothing else.",
    rows: 2,
    group: page,
  },
  {
    id: "issue:deck",
    label: "Deck",
    text: "I, then II, then III, then VI. Each story opens on a photograph and stays with the styling long enough to use.",
    rows: 4,
    group: page,
  },
  ...stories.flatMap((story) => storyFields(story, ["yesterday", "tomorrow", "deck"])),
]
