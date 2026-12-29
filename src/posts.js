const modules = import.meta.glob("./posts/*.mdx", { eager: true })
export const posts = Object.values(modules)
  .map(({ frontmatter, Content }) => ({
    ...frontmatter,
    Content,
    date: new Date(frontmatter.date).toISOString().slice(0, 10),
  }))
  .sort((a, b) => b.date.localeCompare(a.date))
