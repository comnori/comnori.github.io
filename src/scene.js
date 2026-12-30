import { landscape } from "./landscape"
import { bear } from "./bear"
import { coast, commute, study, work } from "./igloo"
import { gaming } from "./gaming"
import { connectTimeline } from "./timeline"
import { oval, smooth } from "./drawing"

const canvas = document.querySelector(".hero canvas"),
  c = canvas.getContext("2d")
const backdrop = document.createElement("canvas")
const pause = document.querySelector("#pause"),
  activity = document.querySelector("#activity")
let pausedBeforePreview
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches
let w,
  h,
  scale,
  mobile,
  night,
  scene,
  route,
  journey = 0,
  previousFrame,
  fadeStart,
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
  // Leave room for the bouncing ball, the roof or the game above the bear.
  const introBottom =
    document.querySelector(".links").getBoundingClientRect().bottom - canvas.getBoundingClientRect().top
  const available = h * 0.807 - introBottom - 14
  if (mobile) scale = Math.min(scale, available / (scene === "play" ? 3.2 : 2.75))
  const dpr = Math.min(window.devicePixelRatio, 2)
  canvas.width = backdrop.width = w * dpr
  canvas.height = backdrop.height = h * dpr
  night = document.documentElement.dataset.night === "true"
  const bg = backdrop.getContext("2d")
  bg.scale(dpr, dpr)
  const swimming = scene === "toWork" || scene === "toIsland"
  landscape(bg, w, h, night, mobile, swimming, scene === "toIsland", introBottom)
  route = swimming ? coast(bg, w, h, mobile) : null
  if (scene === "work") {
    scale = mobile ? Math.min(w * 0.184, h * 0.106, available / 3.25) : Math.min(w * 0.094, h * 0.134)
    position(bg)
    study(bg)
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  draw()
}
const { sin, cos, PI } = Math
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
  oval(c, 0, 0, 0.26, 0.105, "#ec885d")
  oval(c, 0, 0.035, 0.22, 0.072, "#ffe8b7")
  oval(c, 0.16, -0.02, 0.024, 0.024, "#1e3341")
  c.restore()
}
function selectScene(next, preview, progress, restart) {
  journey = progress
  if (!restart) {
    if (route && paused && preview) draw()
    return
  }
  if (preview) {
    pausedBeforePreview ??= paused
    paused = false
  } else if (pausedBeforePreview !== undefined) {
    paused = pausedBeforePreview
    pausedBeforePreview = undefined
  }
  controls()
  scene = next
  previousFrame = null
  elapsed = 0
  resize()
}
function position(ctx) {
  ctx.translate(w * (mobile ? 0.5 : 0.734), h * (mobile ? 0.807 : 0.77))
  ctx.scale(scale, scale)
}
const eveningDuration = 36
const gameStart = 23
function isGaming(t) {
  return scene === "evening" && t % eveningDuration >= gameStart
}
function draw() {
  c.drawImage(backdrop, 0, 0, w, h)
  c.save()
  let label
  if (route) {
    label = commute(c, elapsed, route, scene === "toIsland", journey)
  } else if (scene === "work") {
    position(c)
    label = work(c, scale, elapsed)
  } else if (scene === "play") {
    position(c)
    play()
    label = "공놀이 중"
  } else if (isGaming(elapsed)) {
    position(c)
    const size = mobile ? 0.94 : 1
    c.scale(size, size)
    gaming(c, scale * size, (elapsed % eveningDuration) - gameStart, night)
    label = "게임 중"
  } else {
    label = outdoor(scene === "sleep", elapsed % eveningDuration)
  }
  c.restore()
  if (previousFrame) {
    c.globalAlpha = 1 - smooth(elapsed, fadeStart, fadeStart + 0.45)
    c.drawImage(previousFrame, 0, 0, w, h)
    if (c.globalAlpha === 0) previousFrame = null
    c.globalAlpha = 1
  }
  if (activity.textContent !== label) activity.textContent = label
}

function play() {
  const t = elapsed
  const flight = (t / 1.4) % 1
  const height = 4 * flight * (1 - flight)
  const run = (2 * PI * t) / 8.4
  const dx = 0.28 + 0.42 * cos(run)
  const hop = 0.14 * Math.max(0, sin(PI * flight * 2))
  c.scale(0.9, 0.9)
  c.translate(dx, 0)
  oval(c, 0.18, 0, 1.81, 0.21, "#497ca443")
  c.translate(0, -hop)
  const {
    nose: [x, y],
  } = bear(c, 0.9 * scale, {
    angle: 0.64 + 0.12 * cos(run),
    phase: run * 4,
    stride: Math.abs(sin(run)) * 0.74,
    bow: 0.16 - 0.34 * height,
    breath: 0.012 * sin(t * 3),
  })
  const bx = x + height * 0.27 * cos((PI * t) / 1.4)
  oval(c, bx, 0.13 + hop, 0.32 - height * 0.09, 0.079, "#4383a936")
  c.translate(bx, y - 0.36 - 0.74 * height)
  c.rotate(t * 1.7)
  const r = 0.365
  for (let i = 0; i < 8; i++) {
    c.beginPath()
    c.moveTo(0.105, -0.122)
    c.arc(0, 0, r, (i * PI) / 4, ((i + 1) * PI) / 4 + 0.01)
    c.fillStyle = ["#f05e3e", "#fff6d9", "#109da6", "#ffbd43"][i % 4]
    c.fill()
  }
  oval(c, 0.105, -0.122, 0.064, 0.064, "#fffbe5")
  c.rotate(-t * 1.7)
  const gloss = c.createRadialGradient(-0.14, -0.15, 0.04, 0, 0, 0.37)
  gloss.addColorStop(0, "#ffffffad")
  gloss.addColorStop(0.53, "#ffffff00")
  gloss.addColorStop(1, "#1e365d5c")
  oval(c, 0, 0, r, r, gloss)
}
function outdoor(sleeping, t) {
  const walk = smooth(t, 0, 5) - smooth(t, 15, 21)
  const turn = smooth(t, 13, 15) - smooth(t, 21, 23)
  const distance = mobile ? 0.74 : 1.12
  const dx = sleeping ? 0 : (0.46 - walk) * distance
  const angle = sleeping ? 0.52 : 0.74 + turn * (PI - 1.48) + 0.075 * sin(elapsed * 1.4)
  const stride = sleeping ? 0 : Math.max(sin(PI * smooth(t, 0, 5)), sin(PI * smooth(t, 15, 21)), sin(PI * turn) * 0.6)
  const phase = (smooth(t, 0, 5) + smooth(t, 15, 21)) * PI * 3 + turn * PI * 2
  const swipe = sleeping ? 0 : smooth(t, 5, 5.84) - smooth(t, 5.84, 6.08)
  const reach = sleeping ? 0 : smooth(t, 5, 5.84) - smooth(t, 6.13, 6.7)
  const bow = sleeping
    ? 0
    : 0.35 * (smooth(t, 5.8, 6.15) - smooth(t, 6.2, 6.8)) +
      0.8 * (smooth(t, 7, 8.3) - smooth(t, 8.5, 9.6)) +
      0.12 * sin(t * 10) * (smooth(t, 9.5, 10) - smooth(t, 11.4, 12))
  const label = sleeping
    ? "자는 중"
    : t < 5
      ? "산책 중"
      : t < 6.4
        ? "얼음 깨는 중"
        : t < 9
          ? "낚시 중"
          : t < 12
            ? "식사 중"
            : "산책 중"
  c.translate(w * (mobile ? 0.52 : 0.725), h * (mobile ? 0.813 : 0.77))
  c.scale(scale, scale)
  c.save()
  c.translate(dx, 0)
  c.transform(1, -0.07, -0.9, 1, 0.39, -0.025)
  oval(c, 0, 0, 1.95, 0.19, night ? "#1935517a" : "#77adc365")
  c.restore()
  oval(c, dx, 0.025, 1.19, 0.14, "#44759142")
  const hole = -0.54 * distance - 1.16
  if (!sleeping && t > 6.02 && t < 21) {
    const open = smooth(t, 6.02, 6.3) - smooth(t, 18, 21)
    c.save()
    c.translate(hole, 0.17)
    c.scale(open, open)
    oval(c, 0, 0, 0.57, 0.174, "#aad3e3")
    oval(c, 0, 0.024, 0.5, 0.134, "#1b678b")
    oval(c, 0, 0.065, 0.455, 0.089, "#3594ad")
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
  const {
    mouth: [x, y],
  } = bear(c, scale, {
    angle,
    phase,
    stride,
    asleep: sleeping,
    bow,
    swipe,
    reach,
    breath: 0.019 * sin(elapsed * 2),
  })
  c.filter = "none"
  if (sleeping) {
    c.fillStyle = night ? "#e8f9ff" : "#22516e"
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
  return label
}
let inView = true
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
}).observe(canvas)

function frame(now) {
  if (now - last >= 1000 / 30) {
    if (!paused && inView) {
      const before = elapsed
      elapsed += Math.min(0.08, (now - last) / 1000)
      advancePreview(elapsed)
      if (isGaming(before) !== isGaming(elapsed)) {
        // Crossfade between the walk and seated pose, then release the frame.
        previousFrame = canvas.cloneNode()
        previousFrame.getContext("2d").drawImage(canvas, 0, 0)
        fadeStart = elapsed
      }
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
const advancePreview = connectTimeline(selectScene)
requestAnimationFrame(frame)
