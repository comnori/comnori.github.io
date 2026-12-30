import { bear } from "./bear"
import { box, oval, poly, smooth, mix } from "./drawing"

const canvas = document.querySelector(".presentation canvas")
const c = canvas.getContext("2d")
const toggle = document.querySelector(".presentation button")
const compact = matchMedia("(max-width: 979px)")
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const { sin, cos } = Math

// Follow the reader through the actual sections. Prefer comparison headings
// and subheadings when the author has supplied them.
function slide(heading) {
  const items = []
  for (let el = heading.nextElementSibling; el && el.tagName !== "H2"; el = el.nextElementSibling) {
    if (el.matches(".post-table")) {
      for (const th of el.querySelectorAll("th:not(:first-child)")) items.push(th.textContent.split(" (")[0])
    }
    if (el.tagName === "H3") items.push(el.textContent)
  }
  return { heading, title: heading.textContent, items: items.slice(0, 3) }
}
const slides = Array.from(document.querySelectorAll("article h2"), slide)
if (!slides.length) slides.push(slide(document.querySelector("article h1")))
let index = 0,
  elapsed = 0,
  paused = reduced.matches,
  frame = 0,
  last = 0

function line(x, y, u, v, width, color) {
  c.strokeStyle = color
  c.lineWidth = width
  c.lineCap = "round"
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(u, v)
  c.stroke()
}
function text(str, x, y, size, width, color) {
  c.fillStyle = color
  c.font = "bold " + size + 'px "Noto Sans CJK KR", sans-serif'
  if (c.measureText(str).width > width) {
    while (str && c.measureText(str + "…").width > width) str = str.slice(0, -1)
    str += "…"
  }
  c.fillText(str, x, y)
}

function board(t, night) {
  const { title, items } = slides[index]
  const count = items.length || 3
  const step = t / 3.4
  const active = Math.floor(step) % count
  const previous = (active + count - 1) % count
  const move = smooth(step % 1, 0, 0.19)
  const target = mix(previous, active, move)
  const row = i => 108 + (i + (3 - count) / 2) * 32
  const ink = night ? "#e2f2ff" : "#16384e"
  const accent = night ? "#61e5db" : "#087d81"
  const paper = night ? "#213d57" : "#fcfffe"
  box(c, 4, 1, 328, 219, 10, "#1d445b22")
  box(c, 0, 0, 328, 215, 8, "#23415a")
  box(c, 5, 5, 318, 205, 5, paper)
  box(c, -5, -6, 338, 13, 6, "#2d526a")
  box(c, 2, -5, 324, 4, 2, "#62869b")
  box(c, 20, 23, 20, 6, 3, accent)
  text(String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0"), 49, 33, 15, 105, accent)
  text(title, 19, 70, 24, 289, ink)
  line(20, 83, 304, 83, 1.5, "#769ab856")
  for (let i = 0; i < count; i++) {
    const y = row(i)
    const lit = active === i
    if (items.length) {
      if (lit) box(c, 16, y - 15, 200, 30, 7, night ? "#31516c" : "#dff6f4")
      oval(c, 29, y, 5, 5, lit ? "#f38a40" : accent)
      text(items[i], 45, y + 6, 18, 154, lit ? accent : ink)
    } else {
      const x = i === 1 ? 60 : 28
      box(c, x, y - 5, 34, 10, 4, lit ? "#f5a057" : accent)
      box(c, x + 41, y - 5, 42 + (2 - i) * 19, 10, 4, "#7dbac9")
      box(c, x + 90 + (2 - i) * 19, y - 5, 33, 10, 4, lit ? accent : "#90abbc")
    }
  }
  // The rod follows the highlighted row, with a small pause at each stop.
  return { x: items.length ? 210 : 207, y: row(target) + sin(t * 3) * 2 }
}

function draw() {
  const small = compact.matches
  const night = document.documentElement.dataset.night === "true"
  const t = elapsed + 0.8
  const floor = small ? 133 : 351
  c.clearRect(0, 0, 400, small ? 146 : 390)
  oval(c, 202, floor + 2, 193, small ? 9 : 21, night ? "#0b1a3188" : "#5892aa24")
  if (!small) {
    line(168, 197, 168, 309, 10, "#31556a")
    for (const x of [82, 254]) line(168, 254, x, floor, 7, "#517e92")
    line(168, 250, 168, 337, 8, "#87abba")
  }
  const ratio = small ? 0.62 : 1
  const x = small ? 13 : 11,
    y = small ? 8 : 18
  c.save()
  c.translate(x, y)
  c.scale(ratio, ratio)
  const tip = board(t, night)
  c.restore()

  const scale = small ? 48 : 78
  const bx = small ? 327 : 301,
    by = small ? 124 : 327
  const focus = 0.5 + 0.5 * cos(t * 1.14)
  c.save()
  c.translate(bx, by)
  c.scale(scale, scale)
  const { paw } = bear(c, scale, {
    angle: 1.35,
    breath: 0.022 * sin(t * 2.4),
    seated: {
      turn: -0.32 * focus + 0.12,
      tilt: -0.09 * focus + 0.026 * sin(3 * t),
      point: { lift: 1.11 + 0.45 * (1 - tip.y / 215) + 0.07 * sin(t * 2), out: 1.02 + 0.135 * focus },
    },
  })
  c.restore()
  const hx = bx + paw[0] * scale,
    hy = by + paw[1] * scale
  const tx = x + ratio * tip.x,
    ty = y + ratio * tip.y
  line(hx, hy, tx, ty, small ? 3.1 : 4, night ? "#9cbac8" : "#274a62")
  line(hx, hy, mix(hx, tx, 0.19), mix(hy, ty, 0.19), small ? 6 : 8, "#c7793f")
  oval(c, tx, ty, small ? 4 : 6, small ? 4 : 6, "#f8883d")

  // Faceted wooden lectern with a paw print on the front.
  c.save()
  c.translate(bx, by)
  c.scale(scale, scale)
  poly(c, "#974e34", -0.94, -0.32, 0.94, -0.32, 0.83, 0.4, -0.82, 0.4)
  poly(c, "#b56540", -0.88, -0.3, 0.78, -0.3, 0.69, 0.38, -0.8, 0.38)
  box(c, -1, -0.47, 2, 0.19, 0.052, "#753f32")
  box(c, -1, -0.47, 2, 0.12, 0.047, "#f0ac68")
  oval(c, -0.04, 0.106, 0.147, 0.1, "#ffe5b9")
  for (let i = -1.5; i <= 1.5; i++) oval(c, i * 0.108 - 0.04, -0.086 + i * i * 0.032, 0.044, 0.059, "#ffe5b9")
  c.restore()
}

function animate(now) {
  if (now - last >= 1000 / 20) {
    elapsed += Math.min(0.1, (now - last) / 1000)
    draw()
    last = now
  }
  frame = requestAnimationFrame(animate)
}
function playback() {
  cancelAnimationFrame(frame)
  toggle.classList.toggle("paused", paused)
  toggle.setAttribute("aria-label", paused ? "발표 재생" : "발표 일시 정지")
  if (!paused && !document.hidden) frame = requestAnimationFrame(animate)
}
// Recompute heading offsets when the article reflows (including opening the TOC).
// The scroll handler only compares numbers once per animation frame.
let offsets = []
let pending = false
function section(force = false) {
  pending = false
  const marker = scrollY + innerHeight * 0.34
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const next = atEnd
    ? slides.length - 1
    : Math.max(
        0,
        offsets.findLastIndex(top => top <= marker),
      )
  if (index !== next) {
    index = next
    elapsed = 0
    draw()
  } else if (force) draw()
}
function resize() {
  offsets = slides.map(({ heading }) => heading.getBoundingClientRect().top + scrollY)
  const dpr = Math.min(devicePixelRatio, 2)
  const width = Math.round(canvas.clientWidth * dpr)
  const height = Math.round(canvas.clientHeight * dpr)
  const changed = canvas.width !== width || canvas.height !== height
  if (changed) {
    canvas.width = width
    canvas.height = height
    const ratio = canvas.width / 400
    c.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  section(changed)
}
toggle.onclick = () => {
  paused = !paused
  playback()
}
reduced.onchange = () => {
  paused = reduced.matches
  playback()
}
document.addEventListener("visibilitychange", playback)
window.addEventListener(
  "scroll",
  () => {
    if (pending) return
    pending = true
    requestAnimationFrame(() => section())
  },
  { passive: true },
)
const layout = new ResizeObserver(resize)
layout.observe(canvas)
layout.observe(document.querySelector("article"))
window.addEventListener("resize", resize)
new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-night"] })
resize()
playback()
