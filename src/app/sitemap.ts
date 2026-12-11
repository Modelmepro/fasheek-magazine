import type { MetadataRoute } from "next"
import { stories } from "@/lib/content"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/issue",
    "/letter",
    ...stories.map((story) => `/stories/${story.slug}`),
  ]
  return paths.map((path) => ({
    url: path || "/",
    changeFrequency: path === "" ? "monthly" : "yearly",
    priority: path === "" ? 1 : 0.7,
  }))
}
