// The clock and the interactive timeline use the same Seoul time intervals.
export const runLabel = "강아지와 달리기"
const sleep = { scene: "sleep", label: "수면", actions: "섬에서 잠자기" }
const work = { scene: "work", label: "업무", actions: "노트북 작업 · 커피 · 독서 · 생각" }
const fishing = { scene: "fishing", actions: "얼음낚시 · 식사" }
const desk = { scene: "desk", label: "취미", actions: "게임 · 코딩" }

export const plans = {
  weekday: [
    { start: 0, end: 8, ...sleep },
    { start: 8, end: 10, scene: "toWork", label: "출근", actions: "이글루까지 수영", previewSeconds: 20 },
    { start: 10, end: 12, ...work },
    { start: 12, end: 13, scene: "lunch", label: "점심", actions: "이글루에서 연어 샌드위치" },
    { start: 13, end: 18, ...work },
    { start: 18, end: 20, scene: "toIsland", label: "퇴근", actions: "섬까지 수영", previewSeconds: 20 },
    { start: 20, end: 21, ...fishing, label: "저녁" },
    { start: 21, end: 24, ...desk },
  ],
  holiday: [
    { start: 0, end: 9, ...sleep },
    { start: 9, end: 12, scene: "play", label: "게임", actions: `게임 · ${runLabel}` },
    { start: 12, end: 13, ...fishing, label: "점심" },
    { start: 13, end: 18, ...desk },
    { start: 18, end: 19, ...fishing, label: "저녁" },
    { start: 19, end: 24, scene: "evening", label: "여가", actions: `영화 · 게임 · 코딩 · ${runLabel}` },
  ],
}

const cycles = {
  play: ["game", "run"],
  desk: ["game", "code"],
  evening: ["movie", "game", "code", "run"],
}

// Animation time stops when paused. The Seoul clock still determines the chapter.
export function activityAt(scene, elapsed) {
  const cycle = cycles[scene]
  if (!cycle) return scene
  return cycle[Math.floor(elapsed / 10) % cycle.length]
}

export function periodAt(day, hour) {
  return plans[day].find(({ start, end }) => hour >= start && hour < end)
}

// Avoid announcing the chapter twice when it is also the first activity.
export function periodDescription(label, actions) {
  return actions.split(" · ", 1)[0] === label ? actions : `${label}, ${actions}`
}

export const dayMinutes = 24 * 60

// Include seconds in live mode, so the two-hour crossing advances smoothly.
export function progressAt(period, minutes) {
  const duration = (period.end - period.start) * 60
  return Math.max(0, Math.min(1, (minutes - period.start * 60) / duration))
}
