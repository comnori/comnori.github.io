import assert from "node:assert/strict"
import { readdirSync, readFileSync, statSync } from "node:fs"

const site = "https://comnori.github.io"
const read = path => readFileSync(`dist${path}`, "utf8")
const blog = read("/blog/index.html")
const posts = new Set(Array.from(blog.matchAll(/href="(\/blog\/[^/"]+\/)"/g), match => match[1]))
const sources = readdirSync("src/posts").filter(file => file.endsWith(".mdx"))
assert.ok(posts.size > 0, "No blog posts in the generated index")
assert.equal(posts.size, sources.length, "Each MDX post needs a distinct link in the blog index")

const sitemap = read("/sitemap-0.xml")
assert.ok(read("/sitemap-index.xml").includes(`${site}/sitemap-0.xml`), "Invalid Pages sitemap URL")
for (const route of ["/", "/blog/", ...posts]) {
  assert.ok(sitemap.includes(`<loc>${site}${route}</loc>`), `Missing sitemap entry for ${route}`)
}

// GitHub Pages serves directory indexes and a root 404.html without an SPA fallback.
for (const route of ["/", "/blog/", ...posts, "/404.html"]) {
  const html = read(route.endsWith("/") ? route + "index.html" : route)
  assert.ok(html.includes("<main") || html.includes("<article"), `Missing page content at ${route}`)
  if (posts.has(route)) {
    assert.equal(html.match(/<h1\b/g)?.length, 1, `Expected one post title at ${route}`)
    for (const [, paragraph] of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      assert.doesNotMatch(paragraph, /^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/m, `Unrendered Markdown table at ${route}`)
    }
  }
  for (const [, link] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
    const path = decodeURI(new URL(link, site).pathname)
    const file = "dist" + (path.endsWith("/") ? path + "index.html" : path)
    const target = statSync(file, { throwIfNoEntry: false })
    assert.ok(target?.isFile() && target.size, `Broken reference from ${route} to ${link}`)
  }
}
console.log(`Pages verified: home, blog, ${posts.size} posts, 404, sitemap and local links`)
