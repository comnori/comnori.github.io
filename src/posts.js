const modules = import.meta.glob("./posts/*.mdx", { eager: true })
const day = value => new Date(value).toISOString().slice(0, 10)

export const posts = Object.values(modules)
  .map(({ frontmatter, Content, getHeadings }) => ({
    ...frontmatter,
    Content,
    headings: getHeadings().filter(({ depth }) => depth === 2),
    date: day(frontmatter.date),
    updated: day(frontmatter.updated ?? frontmatter.date),
    url: `/blog${frontmatter.slug}/`,
    markdownUrl: `/blog${frontmatter.slug}.md`,
  }))
  .sort((a, b) => b.date.localeCompare(a.date))

// Preserve publication order for ties. Never recommend unrelated posts to fill a quota.
export function relatedPosts(post) {
  return posts
    .filter(other => other.slug !== post.slug)
    .map(other => ({ other, matches: other.tags?.filter(tag => post.tags?.includes(tag)).length }))
    .filter(({ matches }) => matches)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 2)
    .map(({ other }) => other)
}
