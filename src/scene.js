import { landscape } from "./landscape"
import { bear } from "./bear"

const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d")
const backdrop = document.createElement("canvas")
const pause = document.querySelector("#pause"),
  activity = document.querySelector("#activity")
const clock = document.querySelector("time")
const seoul = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Seoul" })
function tick() {
  clock.textContent = seoul.format(new Date())
}
tick()
setInterval(tick, 10000)
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches
let w,
  h,
  scale,
  mobile,
  night,
  elapsed = 0,
  last = 0
function controls() {
  pause.classList.toggle("paused", paused)
  pause.setAttribute("aria-label", paused ? "재생" : "일시 정지")
}
pause.onclick = () => {
  paused = !paused
  controls()
}
controls()
function resize() {
  w = canvas.clientWidth
  h = canvas.clientHeight
  mobile = matchMedia("(max-aspect-ratio:1/1),(max-width:720px)").matches
  scale = mobile ? Math.min(w * 0.202, h * 0.13) : Math.min(w * 0.106, h * 0.16)
  const dpr = Math.min(window.devicePixelRatio, 2)
  canvas.width = backdrop.width = w * dpr
  canvas.height = backdrop.height = h * dpr
  night = document.documentElement.dataset.night === "true"
  const bg = backdrop.getContext("2d")
  bg.scale(dpr, dpr)
  landscape(bg, w, h, night, mobile)
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  draw()
}
const { sin, cos, PI } = Math
function smooth(t, start, end) {
  const v = Math.min(1, Math.max(0, (t - start) / (end - start)))
  return v * v * (3 - 2 * v)
}
function oval(x, y, rx, ry, color) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, PI * 2)
  c.fillStyle = color
  c.fill()
}
function fish(x, y, angle, size) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(size, size)
  c.fillStyle = "#e3754a"
  c.beginPath()
  c.moveTo(-0.2, 0)
  c.lineTo(-0.4, -0.13)
  c.lineTo(-0.37, 0.12)
  c.fill()
  oval(0, 0, 0.26, 0.105, "#ec885d")
  oval(0, 0.035, 0.22, 0.072, "#ffe8b7")
  oval(0.16, -0.02, 0.024, 0.024, "#1e3341")
  c.restore()
}
function draw() {
  c.drawImage(backdrop, 0, 0, w, h)
  const t = elapsed % 28
  const walk = smooth(t, 0, 5) - smooth(t, 15, 21)
  const turn = smooth(t, 13, 15) - smooth(t, 21, 23)
  const distance = mobile ? 0.74 : 1.12
  const dx = night ? 0 : (0.46 - walk) * distance
  const angle = night ? 0.52 : 0.74 + turn * (PI - 1.48) + 0.075 * sin(elapsed * 1.4)
  const stride = night ? 0 : Math.max(sin(PI * smooth(t, 0, 5)), sin(PI * smooth(t, 15, 21)), sin(PI * turn) * 0.6)
  const phase = (smooth(t, 0, 5) + smooth(t, 15, 21)) * PI * 3 + turn * PI * 2
  const swipe = night ? 0 : smooth(t, 5, 5.84) - smooth(t, 5.84, 6.08)
  const reach = night ? 0 : smooth(t, 5, 5.84) - smooth(t, 6.13, 6.7)
  const bow = night
    ? 0
    : 0.35 * (smooth(t, 5.8, 6.15) - smooth(t, 6.2, 6.8)) +
      0.8 * (smooth(t, 7, 8.3) - smooth(t, 8.5, 9.6)) +
      0.12 * sin(t * 10) * (smooth(t, 9.5, 10) - smooth(t, 11.4, 12))
  const label = night
    ? "자는 중"
    : t < 5
      ? "산책 중"
      : t < 6.4
        ? "얼음 깨는 중"
        : t < 9
          ? "낚시 중"
          : t < 12
            ? "식사 중"
            : t < 23
              ? "산책 중"
              : "쉬는 중"
  if (activity.textContent !== label) activity.textContent = label
  c.save()
  c.translate(w * (mobile ? 0.52 : 0.725), h * (mobile ? 0.813 : 0.77))
  c.scale(scale, scale)
  c.save()
  c.translate(dx, 0)
  c.transform(1, -0.07, -0.9, 1, 0.39, -0.025)
  oval(0, 0, 1.95, 0.19, night ? "#1935517a" : "#77adc365")
  c.restore()
  oval(dx, 0.025, 1.19, 0.14, "#44759142")
  const hole = -0.54 * distance - 1.16
  if (!night && t > 6.02 && t < 21) {
    const open = smooth(t, 6.02, 6.3) - smooth(t, 18, 21)
    c.save()
    c.translate(hole, 0.17)
    c.scale(open, open)
    oval(0, 0, 0.57, 0.174, "#aad3e3")
    oval(0, 0.024, 0.5, 0.134, "#1b678b")
    oval(0, 0.065, 0.455, 0.089, "#3594ad")
    const jump = Math.min(1, (t - 6.02) * 1.5)
    for (let i = 0; i < 12; i++) {
      const x = cos(i * 2.4) * (0.47 + jump * 0.29),
        y = sin(i * 2.4) * 0.14 - jump * (1 - jump) * (1 + (i % 3))
      c.fillStyle = i % 2 ? "#fff" : "#bde7f8"
      c.fillRect(x, y, 0.068, 0.056)
    }
    c.restore()
  }
  c.translate(dx, 0)
  if (night) c.filter = "brightness(.87) saturate(.8)"
  const [x, y] = bear(c, scale, {
    angle,
    phase,
    stride,
    asleep: night,
    bow,
    swipe,
    reach,
    breath: 0.019 * sin(elapsed * 2),
  })
  c.filter = "none"
  if (night) {
    c.fillStyle = "#e8f9ff"
    for (let i = 0; i < 3; i++) {
      const v = (elapsed * 0.28 + i / 3) % 1
      c.globalAlpha = sin(PI * v)
      c.font = "bold " + (0.12 + v * 0.14) + "px sans-serif"
      c.fillText("Z", -1.52 + 0.14 * sin(v * 6), -0.69 - v * 0.86)
    }
  } else if (t > 8.1 && t < 11.7) {
    const catchUp = smooth(t, 8.1, 8.55)
    fish(
      (hole - dx) * (1 - catchUp) + x * catchUp,
      0.18 * (1 - catchUp) + y * catchUp,
      0.4 * sin(t * 9),
      1 - smooth(t, 10, 11.7),
    )
  }
  c.restore()
}
let inView = true
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
}).observe(canvas)

function frame(now) {
  if (now - last >= 1000 / 30) {
    if (!paused && inView) {
      elapsed += Math.min(0.08, (now - last) / 1000)
      draw()
    }
    last = now
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(resize).observe(canvas)
new MutationObserver(() => {
  if (night !== (document.documentElement.dataset.night === "true")) resize()
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-night"] })
resize()
requestAnimationFrame(frame)
