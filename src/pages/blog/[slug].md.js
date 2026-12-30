import { posts } from "../../posts"
import { author } from "../../site"

export function getStaticPaths() {
  return posts.map(post => ({ params: { slug: post.slug.slice(1) }, props: post }))
}

export function GET({ props: post, site }) {
  const { title, description, date, updated, url, markdown } = post
  if (!markdown?.trim()) throw new Error(`Missing Markdown body for ${url}`)
  const revision = updated === date ? "" : ` · ${updated} 수정`
  const content = `# ${title}

> ${description}

[${author.name}](${site}) · ${date} 발행${revision} · [원문](${new URL(url, site)})

${markdown}`
  return new Response(content, { headers: { "Content-Type": "text/markdown; charset=utf-8" } })
}
