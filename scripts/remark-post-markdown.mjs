import { gfmToMarkdown } from "mdast-util-gfm"
import { toMarkdown } from "mdast-util-to-markdown"

// Keep the original tree intact for Astro's HTML renderer.
function markdownNode(node, base) {
  const copy = { ...node }
  if (node.children) copy.children = node.children.flatMap(child => markdownNode(child, base))
  if (node.type.startsWith("mdx")) {
    if (node.name === "br") return { type: "html", value: "<br/>" }
    // Keep prose inside components, never the JS, props or comments.
    return copy.children ?? []
  }
  if (typeof node.url === "string") copy.url = new URL(node.url, base).href
  return copy
}

export function remarkPostMarkdown({ site }) {
  return (tree, file) => {
    const post = file.data.astro.frontmatter
    if (!post.slug) return
    const base = new URL(`/blog${post.slug}/`, site)
    post.markdown = toMarkdown(markdownNode(tree, base), {
      bullet: "-",
      // Emit compact | --- | separators even for wide Korean table cells.
      extensions: [gfmToMarkdown({ stringLength: () => 3 })],
    })
  }
}
