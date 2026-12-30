import { createCanvas, GlobalFonts } from "@napi-rs/canvas"
import { createRequire } from "node:module"
import { posts } from "../../posts"
import { author, blog } from "../../site"
import { landscape } from "../../landscape"
import { bear } from "../../bear"

const require = createRequire(import.meta.url)
for (const subset of ["korean", "latin"]) {
  const font = require.resolve(`@fontsource/nanum-gothic/files/nanum-gothic-${subset}-800-normal.woff2`)
  if (!GlobalFonts.registerFromPath(font, "Nanum")) throw new Error("Unable to load social card font")
}

export function getStaticPaths() {
  const images = [
    { image: "home", title: author.name, subtitle: "AI 엔지니어링 · 소프트웨어 아키텍트" },
    { image: "blog", title: blog.title, subtitle: "AI 엔지니어링 · Java · 개발 환경" },
    ...posts.map(post => ({
      image: post.slug.slice(1),
      title: post.title,
      subtitle: author.name + "   /   " + post.date,
    })),
  ]
  return images.map(({ image, ...props }) => ({ params: { image }, props }))
}

function titleLines(c, title) {
  for (let size = 70; size >= 36; size -= 2) {
    c.font = `800 ${size}px Nanum`
    const lines = [""]
    for (const word of title.split(" ")) {
      const next = (lines.at(-1) + " " + word).trim()
      if (lines.at(-1) && c.measureText(next).width > 630) lines.push(word)
      else lines[lines.length - 1] = next
    }
    if (lines.length <= 3 && lines.every(line => c.measureText(line).width <= 630)) return { lines, size }
  }
  // Very long titles and unbroken identifiers should never prevent publication.
  const lines = [""]
  for (const letter of title) {
    const next = lines.at(-1) + letter
    if (c.measureText(next + "…").width <= 630) lines[lines.length - 1] = next
    else if (lines.length < 3) lines.push(letter)
    else {
      lines[2] = lines[2].trimEnd() + "…"
      break
    }
  }
  return { lines, size: 36 }
}

export function GET({ props: { title, subtitle } }) {
  const canvas = createCanvas(1200, 630)
  const c = canvas.getContext("2d")
  landscape(c, { width: 1200, height: 630 }, 11.5 * 60, false)
  const wash = c.createLinearGradient(0, 0, 920, 0)
  wash.addColorStop(0, "#effaff")
  wash.addColorStop(0.65, "#effaffed")
  wash.addColorStop(1, "#effaff00")
  c.fillStyle = wash
  c.fillRect(0, 0, 1200, 630)

  c.save()
  c.translate(934, 508)
  c.scale(132, 132)
  c.fillStyle = "#386e8b45"
  c.beginPath()
  c.ellipse(0.06, 0, 1.58, 0.16, 0, 0, 2 * Math.PI)
  c.fill()
  bear(c, 132, { angle: 0.62, phase: 0.42, stride: 0.48 }, createCanvas)
  c.restore()

  c.fillStyle = "#086b73"
  c.font = "800 32px Nanum"
  c.fillText("comnori", 74, 100)
  const { lines, size } = titleLines(c, title)
  c.fillStyle = "#112d42"
  lines.forEach((line, i) => c.fillText(line, 70, 330 + (i - (lines.length - 1) / 2) * size * 1.32))
  c.fillStyle = "#086b73"
  c.font = "800 28px Nanum"
  c.fillText(subtitle, 74, 538)
  return new Response(canvas.toBuffer("image/png"), { headers: { "Content-Type": "image/png" } })
}
