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
const rss = read("/rss.xml")
assert.ok(read("/robots.txt").includes(`Sitemap: ${site}/sitemap-index.xml`))
assert.equal(rss.match(/<item>/g)?.length, posts.size)
assert.ok(!sitemap.includes("/404"))
assert.match(read("/404.html"), /<meta name="robots" content="noindex"/)

const descriptions = new Set()
function checkMetadata(route, html) {
  const url = site + route
  assert.ok(html.includes(`<link rel="canonical" href="${url}"`), `Incorrect canonical URL for ${route}`)
  assert.ok(sitemap.includes(`<loc>${url}</loc><lastmod>`), `Missing lastmod for ${route}`)
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(description && !descriptions.has(description), `Missing or duplicate description for ${route}`)
  descriptions.add(description)
  const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)?.[1]
  assert.ok(json, `Missing structured data for ${route}`)
  const graph = JSON.parse(json)["@graph"]
  const type = posts.has(route) ? "BlogPosting" : route === "/" ? "ProfilePage" : "CollectionPage"
  const page = graph.find(node => node["@type"] === type)
  assert.equal(page?.url, url)
  assert.ok(html.includes(`<meta property="og:image" content="${page.image}"`))
  assert.ok(html.includes(`<meta name="twitter:image" content="${page.image}"`))
  const image = readFileSync("dist" + new URL(page.image).pathname)
  assert.deepEqual([image.readUInt32BE(16), image.readUInt32BE(20)], [1200, 630])
  if (posts.has(route)) {
    assert.ok(rss.includes(`<link>${url}</link>`))
    assert.ok(page.dateModified >= page.datePublished)
    assert.equal(page.author["@id"], graph.find(node => node["@type"] === "Person")["@id"])
    assert.ok(sitemap.includes(`<loc>${url}</loc><lastmod>${page.dateModified}`))
  }
}

// GitHub Pages serves directory indexes and a root 404.html without an SPA fallback.
for (const route of ["/", "/blog/", ...posts, "/404.html"]) {
  const html = read(route.endsWith("/") ? route + "index.html" : route)
  assert.ok(html.includes("<main") || html.includes("<article"), `Missing page content at ${route}`)
  if (route !== "/404.html") checkMetadata(route, html)
  if (posts.has(route)) {
    assert.equal(html.match(/<h1\b/g)?.length, 1, `Expected one post title at ${route}`)
    for (const [, paragraph] of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
      assert.doesNotMatch(paragraph, /^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/m, `Unrendered Markdown table at ${route}`)
    }
  }
  for (const [, link] of html.matchAll(/(?:href|src)="((?:\/(?!\/)|#)[^"]*)"/g)) {
    const { pathname, hash } = new URL(link, site + route)
    const path = decodeURI(pathname)
    const file = "dist" + (path.endsWith("/") ? path + "index.html" : path)
    if (hash)
      assert.ok(
        read(file.slice(4)).includes(`id="${decodeURIComponent(hash.slice(1))}"`),
        `Broken fragment ${route} → ${link}`,
      )
    const target = statSync(file, { throwIfNoEntry: false })
    assert.ok(target?.isFile() && target.size, `Broken reference from ${route} to ${link}`)
  }
}
console.log(
  `Pages verified: home, blog, ${posts.size} posts, 404, structured data, social cards, RSS, sitemap and local links`,
)
