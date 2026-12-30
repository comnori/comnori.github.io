import { connectTimeline } from "./timeline"

let canvas = document.querySelector(".hero canvas")
const pause = document.querySelector("#pause")
const activity = document.querySelector("#activity")
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const compact = matchMedia("(max-aspect-ratio:1/1),(max-width:720px)")
const root = document.documentElement
const state = { scene: null, journey: 0, minutes: 0, elapsed: 0, epoch: 0, view: null, night: false, darkness: 0 }
let paused = reduced.matches
let pausedBeforePreview
let inView = true
let dirty = true
let busy = false
let worker, render
let last = 0
let economy = navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2
let slowFrames = 0
let sentAt = 0

function controls() {
  pause.classList.toggle("paused", paused)
  pause.setAttribute("aria-label", paused ? "재생" : "일시 정지")
}
pause.onclick = () => {
  paused = !paused
  controls()
}
reduced.onchange = () => {
  paused = reduced.matches
  pausedBeforePreview = undefined
  dirty = true
  controls()
}
controls()

// Read layout only when it changes. Changing chapters never resizes the DOM canvas.
function measure() {
  const intro = document.querySelector(".intro").getBoundingClientRect()
  const links = document.querySelector(".links").getBoundingClientRect()
  const header = document.querySelector("header")
  const top = canvas.getBoundingClientRect().top
  const view = {
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    linksRight: links.right,
    introLeft: intro.left,
    introTop: intro.top - top,
    headerBottom: Math.max(...Array.from(header.children, el => el.getBoundingClientRect().bottom)) - top,
    introBottom: links.bottom - top,
    dpr: Math.min(devicePixelRatio, economy ? 1.25 : 2),
    mobile: compact.matches,
  }
  if (Object.keys(view).every(key => state.view?.[key] === view[key])) return
  state.view = { ...view, revision: (state.view?.revision ?? 0) + 1 }
  dirty = true
}

function selectScene(next, preview, progress, restart, minutes) {
  if (paused && Math.floor(minutes) !== Math.floor(state.minutes)) dirty = true
  state.minutes = minutes
  state.journey = progress
  if (!restart) {
    if (paused && preview) dirty = true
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
  state.scene = next
  state.elapsed = 0
  state.epoch++
  dirty = true
}

function complete({ label, epoch }) {
  busy = false
  if (epoch !== state.epoch) return
  if (activity.textContent !== label) activity.textContent = label
  if (!economy && !document.hidden) {
    slowFrames = performance.now() - sentAt > 45 ? slowFrames + 1 : 0
    if (slowFrames >= 8) {
      economy = true
      measure()
    }
  }
}

// Keep just the newest state while the renderer is busy, including during a drag.
function frame(now) {
  const changingLight = state.darkness !== Number(state.night)
  const due = (!paused || changingLight) && now - last >= 1000 / (economy ? 20 : 30)
  if (inView && !document.hidden && (dirty || due)) {
    if (!dirty && !paused && last) {
      state.elapsed += Math.min(0.1, (now - last) / 1000)
      advancePreview(state.elapsed)
    }
    last = now
    if (!busy && (worker || render)) {
      dirty = false
      busy = true
      sentAt = performance.now()
      // The same CSS transition drives the UI and the worker, even with the bear paused.
      if (changingLight) state.darkness = Number(getComputedStyle(root).getPropertyValue("--darkness"))
      if (worker) worker.postMessage(state)
      else complete({ label: render(state), epoch: state.epoch })
    }
  }
  requestAnimationFrame(frame)
}

const visibility = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
  last = 0
})
const size = new ResizeObserver(measure)
function observe() {
  size.observe(canvas)
  visibility.observe(canvas)
  measure()
}

async function fallback() {
  if (worker) {
    worker.terminate()
    worker = null
    // A canvas already transferred to a failed worker cannot be reclaimed.
    const replacement = canvas.cloneNode()
    canvas.replaceWith(replacement)
    size.unobserve(canvas)
    visibility.unobserve(canvas)
    canvas = replacement
    observe()
  }
  const { createRenderer } = await import("./scene-renderer")
  render = createRenderer(canvas)
  busy = false
  dirty = true
}

const advancePreview = connectTimeline(selectScene)
observe()
size.observe(document.querySelector(".links"))
document.fonts.ready.then(measure)
state.night = root.dataset.night === "true"
state.darkness = Number(state.night)
new MutationObserver(() => {
  const night = root.dataset.night === "true"
  if (state.night !== night) {
    state.night = night
    dirty = true
  }
}).observe(root, { attributes: true, attributeFilter: ["data-night"] })

if (canvas.transferControlToOffscreen && typeof Worker !== "undefined") {
  try {
    worker = new Worker(new URL("./scene-worker.js", import.meta.url), { type: "module" })
    worker.onmessage = ({ data }) => complete(data)
    worker.onerror = fallback
    const surface = canvas.transferControlToOffscreen()
    worker.postMessage({ canvas: surface }, [surface])
  } catch {
    fallback()
  }
} else fallback()
requestAnimationFrame(frame)
