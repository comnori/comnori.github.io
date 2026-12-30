import { readdirSync, readFileSync } from "node:fs"
import { defineConfig } from "astro/config"
import { parseFrontmatter } from "astro/markdown"
import sitemap from "@astrojs/sitemap"
import mdx from "@astrojs/mdx"
import { remarkPostMarkdown } from "./scripts/remark-post-markdown.mjs"
import { profile } from "./src/site.js"

const site = "https://comnori.github.io"

// Use editorial dates so unrelated builds don't mark all pages as changed.
const modified = new Map([["/", profile.updated]])
const folder = new URL("./src/posts/", import.meta.url)
for (const file of readdirSync(folder).filter(name => name.endsWith(".mdx"))) {
  const { frontmatter: post } = parseFrontmatter(readFileSync(new URL(file, folder), "utf8"))
  const day = new Date(post.updated ?? post.date).toISOString().slice(0, 10)
  modified.set(`/blog${post.slug}/`, day)
  if (day > (modified.get("/blog/") ?? "")) modified.set("/blog/", day)
}

export default defineConfig({
  site,
  integrations: [
    mdx({ gfm: true, remarkPlugins: [[remarkPostMarkdown, { site }]] }),
    sitemap({
      filter: url => new URL(url).pathname.endsWith("/"),
      serialize: item => ({ ...item, lastmod: modified.get(new URL(item.url).pathname) }),
    }),
  ],
  devToolbar: { enabled: false },
  server: { port: 8000 },
})
