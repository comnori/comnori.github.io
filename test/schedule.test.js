import assert from "node:assert/strict"
import { test } from "node:test"
import { activityAt, plans, periodAt, periodDescription, progressAt } from "../src/day-plan.js"
import { schedule } from "../src/schedule.js"

const at = (date, time) => schedule(new Date(date + "T" + time + ":00+09:00")).scene

test("Seoul time, including the date change from UTC", () => {
  assert.deepEqual(schedule(new Date("2026-12-29T15:01:00Z")), {
    date: "2026-12-30",
    time: "00:01",
    minutes: 1,
    dayType: "weekday",
    scene: "sleep",
  })
})
function checkDay(date, expected) {
  let start = 0
  for (const [end, scene] of expected) {
    const midnight = Date.parse(date + "T00:00:00+09:00")
    for (const seconds of [start * 3600, end * 3600 - 1]) {
      const result = schedule(new Date(midnight + seconds * 1000))
      assert.equal(result.scene, scene, date + " " + result.time)
    }
    start = end
  }
  assert.equal(start, 24)
}

test("weekday meal breaks, commutes, work and desk time at both ends of every chapter", () => {
  checkDay("2026-12-30", [
    [8, "sleep"],
    [10, "toWork"],
    [12, "work"],
    [13, "lunch"],
    [18, "work"],
    [20, "toIsland"],
    [21, "fishing"],
    [24, "desk"],
  ])
})
test("weekends, lunar holidays, observed days, elections and temporary holidays", () => {
  for (const date of [
    "2026-12-26",
    "2026-12-27",
    "2026-02-17",
    "2026-09-24",
    "2026-03-02",
    "2026-05-01",
    "2026-05-25",
    "2026-07-17",
    "2026-06-03",
    "2025-01-27",
    "2027-02-09",
    "2027-12-27",
  ]) {
    checkDay(date, [
      [9, "sleep"],
      [12, "play"],
      [13, "fishing"],
      [18, "desk"],
      [19, "fishing"],
      [24, "evening"],
    ])
  }
})

test("Seoul midnight switches from weekday desk time to holiday sleep and back", () => {
  assert.equal(schedule(new Date("2026-12-31T14:59:59Z")).scene, "desk")
  assert.equal(schedule(new Date("2026-12-31T15:00:00Z")).scene, "sleep")
  assert.equal(schedule(new Date("2027-01-03T14:59:59Z")).scene, "evening")
  assert.equal(schedule(new Date("2027-01-03T15:00:00Z")).scene, "sleep")
})

test("holiday morning and evening use the same dog run label", () => {
  const morning = periodAt("holiday", 9)
  const evening = periodAt("holiday", 19)
  assert.equal(morning.label, "게임")
  assert.equal(periodDescription(morning.label, morning.actions), "게임 · 강아지와 달리기")
  assert.equal(periodDescription(evening.label, evening.actions), "여가, 영화 · 게임 · 코딩 · 강아지와 달리기")
})

test("each leisure cycle shows the right activities in order and repeats", () => {
  for (const [scene, actions] of Object.entries({
    play: ["game", "run"],
    desk: ["game", "code"],
    evening: ["movie", "game", "code", "run"],
  })) {
    for (let i = 0; i < actions.length * 2; i++) {
      assert.equal(activityAt(scene, i * 10), actions[i % actions.length])
      assert.equal(activityAt(scene, i * 10 + 9.99), actions[i % actions.length])
    }
  }
  for (const scene of ["work", "sleep", "lunch", "fishing", "toIsland", "toWork"]) {
    assert.equal(activityAt(scene, 32), scene)
  }
})
test("recurring public holidays after published calendars", () => {
  for (const date of [
    "2028-01-26",
    "2028-01-27",
    "2028-01-28",
    "2028-03-01",
    "2028-05-02",
    "2028-10-02",
    "2028-10-03",
    "2028-10-04",
    "2028-10-05",
    "2028-12-25",
  ])
    assert.equal(at(date, "11:30"), "play", date)
  assert.equal(at("2028-01-31", "11:30"), "work")
})

test("each timeline covers every Seoul hour once, even during shared night scenes", () => {
  for (const [dayType, date] of [
    ["weekday", "2026-12-30"],
    ["holiday", "2026-12-25"],
  ]) {
    for (let hour = 0; hour < 24; hour++) {
      const now = new Date(date + "T" + String(hour).padStart(2, "0") + ":00:00+09:00")
      const result = schedule(now)
      const slots = plans[dayType].filter(period => period.start <= hour && hour < period.end)
      assert.equal(result.dayType, dayType)
      assert.equal(slots.length, 1)
      assert.equal(slots[0].scene, result.scene)
      assert.ok(slots[0].actions.length)
    }
  }
})

test("commutes track Seoul time from 0 to 100% without restarting", () => {
  for (const [hour, scene] of [
    [8, "toWork"],
    [18, "toIsland"],
  ]) {
    const start = Date.parse("2026-12-30T" + String(hour).padStart(2, "0") + ":00:00+09:00")
    const period = periodAt("weekday", hour)
    for (const seconds of [0, 14, 60, 1800, 3600, 5400, 7199]) {
      const now = schedule(new Date(start + seconds * 1000))
      assert.equal(now.scene, scene)
      assert.ok(Math.abs(progressAt(period, now.minutes) - seconds / 7200) < 1e-10)
    }
    assert.equal(progressAt(period, (hour + 2) * 60), 1)
  }
})
