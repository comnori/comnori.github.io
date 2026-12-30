import { landscape } from "./landscape"
import { bear } from "./bear"
import { coast, commute, study, work, lunch } from "./igloo"
import { atDesk, movie } from "./gaming"
import { runTogether } from "./sheltie"
import { activityAt } from "./day-plan"
import { createSurface, oval, smooth } from "./drawing"

// Every renderer owns its buffers. The worker and the main-thread fallback
// use the same geometry, animation clock and drawing code.
export function createRenderer(canvas) {
  const c = canvas.getContext("2d")
  let w, h, scale, centerX, mobile, night, scene, journey, elapsed, route, backdrop
  let previousFrame, fadeStart, lastAction, lastEpoch, lastView
  const backgrounds = new Map()

  function prepare(view) {
    const { width, height, dpr, linksRight, introBottom } = view
    w = width
    h = height
    mobile = view.mobile
    const pixelWidth = Math.round(w * dpr)
    const pixelHeight = Math.round(h * dpr)
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    scale = mobile ? Math.min(w * 0.202, h * 0.13) : Math.min(w * 0.106, h * 0.16)
    // Leave room for the bouncing ball, the roof or the game above the bear.
    centerX = w * (mobile ? 0.5 : 0.734)
    if (!mobile && ["play", "desk", "evening"].includes(scene)) {
      // Keep the monitor and the running pair clear of the contact buttons.
      centerX = Math.max(centerX, (linksRight + w) / 2)
      scale = Math.min(scale, (w - centerX - 12) / 2.38)
    }
    const available = h * 0.807 - introBottom - 14
    if (mobile) scale = Math.min(scale, available / (scene === "play" ? 3.2 : 2.75))

    const indoors = scene === "work" || scene === "lunch"
    if (indoors) scale = mobile ? Math.min(w * 0.184, h * 0.106, available / 3.25) : Math.min(w * 0.094, h * 0.134)
    const swimming = scene === "toWork" || scene === "toIsland"
    const key = (swimming ? scene : indoors ? "study" : "island") + night
    if (!backgrounds.has(key)) {
      // Keep at most two recent backgrounds, or just one on large displays.
      const limit = pixelWidth * pixelHeight > 2000000 ? 1 : 2
      if (backgrounds.size >= limit) backgrounds.delete(backgrounds.keys().next().value)
      const surface = createSurface(pixelWidth, pixelHeight)
      const bg = surface.getContext("2d")
      bg.scale(dpr, dpr)
      landscape(bg, w, h, night, mobile, swimming, scene === "toIsland", introBottom)
      const coastRoute = swimming ? coast(bg, w, h, mobile) : null
      if (indoors) {
        position(bg)
        study(bg)
      }
      backgrounds.set(key, { surface, coastRoute })
    }
    const cached = backgrounds.get(key)
    backdrop = cached.surface
    route = cached.coastRoute
  }

  const { sin, cos, PI } = Math
  return function render(frame) {
    const resized = frame.view.revision !== lastView
    if (resized) backgrounds.clear()
    const reset = resized || frame.epoch !== lastEpoch || frame.night !== night
    scene = frame.scene
    elapsed = frame.elapsed
    journey = frame.journey
    night = frame.night
    const action = activityAt(scene, elapsed)
    if (reset) {
      lastEpoch = frame.epoch
      lastView = frame.view.revision
      previousFrame = null
      prepare(frame.view)
    } else if (lastAction !== action) {
      previousFrame = createSurface(canvas.width, canvas.height)
      previousFrame.getContext("2d").drawImage(canvas, 0, 0)
      fadeStart = elapsed
    }
    lastAction = action
    return draw(action)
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
    oval(c, 0, 0, 0.26, 0.105, "#ec885d")
    oval(c, 0, 0.035, 0.22, 0.072, "#ffe8b7")
    oval(c, 0.16, -0.02, 0.024, 0.024, "#1e3341")
    c.restore()
  }
  function position(ctx) {
    ctx.translate(centerX, h * (mobile ? 0.807 : 0.77))
    ctx.scale(scale, scale)
  }
  function draw(action) {
    c.drawImage(backdrop, 0, 0, w, h)
    c.save()
    let label
    if (route) {
      label = commute(c, elapsed, route, scene === "toIsland", journey)
    } else {
      position(c)
      switch (action) {
        case "work":
          label = work(c, scale, elapsed)
          break
        case "lunch":
          lunch(c, scale, elapsed)
          label = "샌드위치 먹는 중"
          break
        case "ball":
          play()
          label = "공놀이 중"
          break
        case "run":
          runTogether(c, scale, elapsed, night)
          label = "강아지와 달리는 중"
          break
        case "game":
        case "code":
          atDesk(c, scale, elapsed, night, action === "game")
          label = action === "game" ? "게임 중" : "코딩 중"
          break
        case "movie":
          movie(c, scale, elapsed, night)
          label = "영화 보는 중"
          break
        case "sleep":
          sleep()
          label = "자는 중"
          break
        case "fishing":
          // Open on a fish in the hole, including the reduced-motion still.
          label = fishing((elapsed + 3) % 10)
          break
      }
    }
    c.restore()
    if (previousFrame) {
      c.globalAlpha = 1 - smooth(elapsed, fadeStart, fadeStart + 0.45)
      c.drawImage(previousFrame, 0, 0, w, h)
      if (c.globalAlpha === 0) previousFrame = null
      c.globalAlpha = 1
    }
    return label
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
  function iceBear(pose) {
    oval(c, 0, 0.025, 1.39, 0.16, night ? "#19355185" : "#5487a74d")
    if (night) c.filter = "brightness(.87) saturate(.8)"
    const model = bear(c, scale, { ...pose, breath: 0.019 * sin(elapsed * 2) })
    c.filter = "none"
    return model
  }

  function sleep() {
    iceBear({ angle: 0.52, asleep: true })
    c.fillStyle = night ? "#e8f9ff" : "#22516e"
    for (let i = 0; i < 3; i++) {
      const v = (elapsed * 0.28 + i / 3) % 1
      c.globalAlpha = sin(PI * v)
      c.font = "bold " + (0.12 + v * 0.14) + "px sans-serif"
      c.fillText("Z", -1.52 + 0.14 * sin(v * 6), -0.69 - v * 0.86)
    }
  }

  function fishing(t) {
    c.translate(0.27, 0)
    const hole = -1.42
    const open = smooth(t, 0.96, 1.32) - smooth(t, 9, 10)
    if (open > 0) {
      c.save()
      c.translate(hole, 0.16)
      c.scale(open, open)
      oval(c, 0, 0, 0.65, 0.203, "#aad3e3")
      oval(c, 0, 0.024, 0.56, 0.154, "#1b678b")
      oval(c, 0, 0.065, 0.5, 0.089, "#3594ad")
      const jump = smooth(t, 0.96, 1.75)
      const splash = smooth(t, 4.1, 4.92)
      for (let i = 0; i < 12; i++) {
        const x = cos(i * 2.4) * 0.51
        const a = 1 + (i % 3) * 0.62
        if (jump < 1) {
          c.fillStyle = i % 2 ? "#fff" : "#bde7f8"
          c.fillRect(x * (1 + jump * 0.3), -jump * (1 - jump) * a, 0.062, 0.05)
        }
        if (splash > 0 && splash < 1) oval(c, x * splash, -splash * (1 - splash) * a, 0.027, 0.055, "#8fd9f5")
      }
      if (t > 1.6 && t < 4.1) fish(0.17 * sin(3 * t), 0.022, 0.09 * sin(8 * t), 0.67 * smooth(t, 1.6, 2.65))
      c.restore()
    }
    const chew = smooth(t, 5.32, 5.68) - smooth(t, 7.5, 8.2)
    const {
      mouth: [x, y],
    } = iceBear({
      angle: 0.77 + 0.055 * sin((t * PI) / 5),
      swipe: smooth(t, 0, 0.8) - smooth(t, 0.8, 1.03),
      reach: smooth(t, 0, 0.8) - smooth(t, 1.16, 1.83),
      bow:
        0.36 * (smooth(t, 0.76, 1.1) - smooth(t, 1.2, 1.8)) +
        0.83 * (smooth(t, 2.5, 4.1) - smooth(t, 4.36, 5.62)) +
        (0.12 * sin(t * 10) - 0.07) * chew,
    })
    if (t >= 4.1 && t < 8) {
      const take = smooth(t, 4.1, 4.56)
      fish(
        hole + (x - hole) * take,
        0.18 + (y - 0.18) * take,
        0.4 * sin(t * 9),
        (0.67 + 0.55 * take) * (1 - smooth(t, 6.1, 8)),
      )
    }
    return t < 1.25 ? "얼음 깨는 중" : t < 4.6 || t >= 8 ? "얼음낚시 중" : "생선 먹는 중"
  }
}
