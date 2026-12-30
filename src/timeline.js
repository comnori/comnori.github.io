import { schedule } from "./schedule"
import { dayMinutes, periodAt, periodDescription, plans, progressAt } from "./day-plan"

function timeLabel(minutes) {
  const pad = number => String(Math.floor(number)).padStart(2, "0")
  return pad(minutes / 60) + ":" + pad(minutes % 60)
}

// 24:00 is the right edge of today's last chapter, not tomorrow morning.
const clampMinute = value => Math.max(0, Math.min(dayMinutes - 1, Math.round(value)))

export function connectTimeline(select) {
  const root = document.documentElement
  const clock = document.querySelector("footer time")
  const panel = document.querySelector(".day-plan")
  const days = panel.querySelectorAll("[data-day]")
  const tracks = panel.querySelectorAll("[data-plan]")
  const actions = panel.querySelector(".actions")
  const live = panel.querySelector(".live")
  const slider = panel.querySelector("input")
  const hint = panel.querySelector(".seek-hint")
  const previewTime = panel.querySelector(".preview-time")
  let day, active, preview, hovered, lastHour
  let playingTrip = false

  function describe(slot) {
    hovered?.button.classList.remove("hovered")
    hovered = slot
    hovered?.button.classList.add("hovered")
    previewTime.hidden = !!hovered && hovered.period !== active
    const label = hovered?.period.actions ?? active.actions
    if (actions.textContent !== label) actions.textContent = label
  }

  function show(nextDay, minutes, previewing, replay = false) {
    const period = periodAt(nextDay, minutes / 60)
    playingTrip = replay && !!period.previewSeconds
    const changed = nextDay !== day || active !== period || preview !== previewing || replay
    if (changed) {
      day = nextDay
      active = period
      preview = previewing
      live.disabled = !preview
      for (const button of days) button.setAttribute("aria-pressed", button.dataset.day === day)
      for (const track of tracks) track.hidden = track.dataset.plan !== day
      for (const slot of slots) slot.button.setAttribute("aria-pressed", slot.day === day && slot.period === active)
      describe()
    }

    // The holiday evening chapter spans both sides of sunset.
    const hour = String(Math.floor(minutes / 60))
    if (changed || hour !== lastHour) {
      lastHour = hour
      if (preview) root.dataset.previewHour = hour
      else delete root.dataset.previewHour
      window.updateLight(root.dataset.mode)
    }
    updatePosition(minutes)
    select(active.scene, preview, progressAt(active, minutes), changed, minutes)
  }

  function updatePosition(minutes) {
    const time = timeLabel(minutes)
    previewTime.textContent = preview ? time : ""
    slider.value = Math.floor(minutes)
    slider.setAttribute("aria-valuetext", time + " " + periodDescription(active.label, active.actions))
    panel.style.setProperty("--position", (minutes / dayMinutes) * 100 + "%")
    for (const slot of slots) {
      if (slot.day === day) slot.button.style.setProperty("--filled", progressAt(slot.period, minutes) * 100 + "%")
    }
  }

  function tick() {
    const now = schedule(new Date())
    if (clock.textContent !== now.time) clock.textContent = now.time
    if (!preview) show(now.dayType, now.minutes, false)
  }
  function restore() {
    hint.hidden = true
    const now = schedule(new Date())
    show(now.dayType, now.minutes, false)
  }

  const slots = Array.from(tracks).flatMap(track => {
    const day = track.dataset.plan
    return plans[day].map(period => {
      const button = track.querySelector('[data-start="' + period.start + '"]')
      const slot = { day, period, button }
      button.onclick = () => show(day, period.start * 60, true, true)
      button.onpointerenter = button.onfocus = () => describe(slot)
      button.onpointerleave = button.onblur = () => describe()
      return slot
    })
  })
  for (const button of days) button.onclick = () => show(button.dataset.day, slider.valueAsNumber, true, true)

  slider.onpointerdown = () => {
    playingTrip = false
  }
  slider.oninput = () => show(day, clampMinute(slider.valueAsNumber), true)
  slider.onpointermove = event => {
    const { left, width } = slider.parentElement.getBoundingClientRect()
    const minutes = clampMinute(((event.clientX - left) / width) * dayMinutes)
    const period = periodAt(day, minutes / 60)
    describe(slots.find(slot => slot.day === day && slot.period === period))
    hint.textContent = timeLabel(minutes) + "  " + period.label
    hint.style.setProperty("--cursor", (minutes / dayMinutes) * 100 + "%")
    hint.hidden = false
  }
  slider.onpointerleave = slider.onpointercancel = () => {
    hint.hidden = true
    describe()
  }
  live.onclick = restore
  document.addEventListener("keydown", e => {
    if (preview && e.key === "Escape") restore()
  })
  tick()
  setInterval(tick, 1000)
  document.addEventListener("visibilitychange", tick)

  // Only an explicit chapter click plays the whole trip. Seeking holds the selected time.
  return function advancePreview(elapsed) {
    if (!playingTrip) return
    const progress = Math.min(1, elapsed / active.previewSeconds)
    const minutes = (active.start + (active.end - active.start) * progress) * 60
    const minute = Math.min(Math.floor(minutes), active.end * 60 - 1)
    if (slider.valueAsNumber !== minute) updatePosition(minute)
    select(active.scene, true, progress, false, minute)
    if (progress === 1) playingTrip = false
  }
}
