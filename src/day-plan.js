// The clock and the interactive timeline use the same Seoul time intervals.
const sleep = { start: 0, end: 8, scene: "sleep", label: "수면", actions: "섬에서 잠자기" }
const evening = { start: 20, end: 24, scene: "evening", label: "저녁", actions: "산책 · 얼음낚시 · 게임" }
export const plans = {
  weekday: [
    sleep,
    { start: 8, end: 10, scene: "toWork", label: "출근", actions: "이글루까지 수영", previewSeconds: 20 },
    { start: 10, end: 18, scene: "work", label: "업무", actions: "노트북 작업 · 커피 · 독서 · 생각" },
    { start: 18, end: 20, scene: "toIsland", label: "퇴근", actions: "섬까지 수영", previewSeconds: 20 },
    evening,
  ],
  holiday: [sleep, { start: 8, end: 20, scene: "play", label: "놀이", actions: "얼음 위에서 공놀이" }, evening],
}
export function periodAt(day, hour) {
  return plans[day].find(({ start, end }) => hour >= start && hour < end)
}

export const dayMinutes = 24 * 60

// Include seconds in live mode, so the two-hour crossing advances smoothly.
export function progressAt(period, minutes) {
  const duration = (period.end - period.start) * 60
  return Math.max(0, Math.min(1, (minutes - period.start * 60) / duration))
}
