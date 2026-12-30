import { schedule } from "./schedule"
import { periodAt } from "./day-plan"

export function connectTimeline(select) {
  const root = document.documentElement
  const clock = document.querySelector("footer time")
  const panel = document.querySelector(".day-plan")
  const days = panel.querySelectorAll("[data-day]")
  const tracks = panel.querySelectorAll("[data-plan]")
  const slots = panel.querySelectorAll("[data-scene]")
  const actions = panel.querySelector(".actions")
  const live = panel.querySelector(".live")
  let active
  let preview = false

  function show(day, scene, previewing) {
    preview = previewing
    live.disabled = !preview
    for (const button of days) button.setAttribute("aria-pressed", button.dataset.day === day)
    for (const track of tracks) track.hidden = track.dataset.plan !== day
    for (const button of slots) {
      const selected = !button.parentElement.hidden && button.dataset.scene === scene
      button.setAttribute("aria-pressed", selected)
      if (selected) active = button
    }
    actions.textContent = active.dataset.actions
    if (preview) root.dataset.previewHour = active.dataset.start
    else delete root.dataset.previewHour
    window.updateLight(root.dataset.mode)
    select(scene, preview)
  }

  function tick() {
    const now = schedule(new Date())
    if (clock.textContent !== now.time) clock.textContent = now.time
    if (
      !preview &&
      (!active || active.dataset.scene !== now.scene || active.parentElement.dataset.plan !== now.dayType)
    ) {
      show(now.dayType, now.scene, false)
    }
  }
  function restore() {
    const now = schedule(new Date())
    show(now.dayType, now.scene, false)
  }
  for (const slot of slots) {
    slot.onclick = () => show(slot.parentElement.dataset.plan, slot.dataset.scene, true)
    slot.onpointerenter = slot.onfocus = () => {
      actions.textContent = slot.dataset.actions
    }
    slot.onpointerleave = slot.onblur = () => {
      actions.textContent = active.dataset.actions
    }
  }
  // The daytime activities distinguish workdays from days off.
  for (const button of days) {
    button.onclick = () => {
      const day = button.dataset.day
      show(day, periodAt(day, 10).scene, true)
    }
  }
  live.onclick = restore
  document.addEventListener("keydown", e => {
    if (preview && e.key === "Escape") restore()
  })
  tick()
  setInterval(tick, 1000)
  document.addEventListener("visibilitychange", tick)
}
