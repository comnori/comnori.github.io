import rss from "@astrojs/rss"
import { posts } from "../posts"
import { blog } from "../site"

export function GET({ site }) {
  return rss({
    site,
    ...blog,
    customData: "<language>ko-KR</language>",
    items: posts.map(({ title, description, url, date, tags }) => ({
      title,
      description,
      link: url,
      pubDate: new Date(date),
      categories: tags,
    })),
  })
}
