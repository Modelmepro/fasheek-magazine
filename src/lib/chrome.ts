import type { CopyField } from "@/lib/copy-field"
import { journal } from "@/lib/public-journal"

const chrome = "On every page"

export const chromeFields: CopyField[] = [
  { id: "wordmark:name", label: "Name", text: "Fasheek", group: chrome },
  { id: "wordmark:sub", label: "Name, second line", text: "Magazine", group: chrome },
  { id: "masthead:date", label: "Date", text: journal.dateLabel, group: chrome },
  { id: "masthead:issue", label: "Issue", text: journal.issue, group: chrome },
  { id: "masthead:volume", label: "Volume", text: journal.volume, group: chrome },
  {
    id: "phrase:yesterday-suffix",
    label: "Yesterday ending",
    text: "is so yesterday.",
    group: chrome,
  },
  {
    id: "phrase:tomorrow-suffix",
    label: "Tomorrow ending",
    text: "is tomorrow.",
    group: chrome,
  },
  {
    id: "footer:tagline",
    label: "Footer line",
    text: "High fashion. Styled forward.",
    rows: 2,
    group: chrome,
  },
  {
    id: "footer:editor",
    label: "Editor credit",
    text: `Editor-in-chief, ${journal.editor}`,
    group: chrome,
  },
  {
    id: "footer:creative",
    label: "Creative credit",
    text: `Creative director, ${journal.creativeDirector}`,
    group: chrome,
  },
  {
    id: "footer:fashion",
    label: "Fashion credit",
    text: `Fashion director, ${journal.fashionDirector}`,
    group: chrome,
  },
  {
    id: "footer:credits",
    label: "Photo credit",
    text: "Color and fruit photographs via Unsplash and Pexels. The hat photograph was made for this issue. Runway film via Mixkit. Yacht film via Pexels. The people pictured are models in those photographs, not staff of this magazine.",
    rows: 5,
    group: chrome,
  },
  {
    id: "footer:volume",
    label: "Volume line",
    text: `${journal.volume} · ${journal.dateLabel} · Paris`,
    group: chrome,
  },
  {
    id: "footer:publication",
    label: "Publication line",
    text: "A Model Me Pro LLC publication",
    group: chrome,
  },
]
