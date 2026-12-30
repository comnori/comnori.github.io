import { posts } from "../posts"
import { author, blog, profile } from "../site"

export function GET({ site }) {
  const articles = posts.map(({ title, description, markdownUrl }) => {
    const label = title.replaceAll(/[\\[\]]/g, "\\$&")
    return `- [${label}](${new URL(markdownUrl, site)}) ${description}`
  })
  const content = `# ${author.name} (comnori)

> ${profile.description}

## 프로필

- [${author.name} · ${author.jobTitle}](${site})
- [개발 철학](${new URL("/#philosophy", site)}) AI에 맡길 판단과 시스템이 보장할 규칙을 구분하고, 실패 사례와 처리 비용으로 자동화의 가치를 평가합니다.
- [주요 경력](${new URL("/#career", site)})

## 기술 블로그 (Markdown)

${articles.join("\n")}

## Optional

- [${blog.title}](${new URL("/blog/", site)})
- [RSS](${new URL("/rss.xml", site)})
- [GitHub](${author.github})
- [LinkedIn](${author.linkedin})
`
  return new Response(content, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
