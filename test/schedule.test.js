import assert from "node:assert/strict"
import { test } from "node:test"
import { plans, periodAt, progressAt } from "../src/day-plan.js"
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
test("weekdays have separate commutes and start directly at the desk at 10:00", () => {
  const day = "2026-12-30"
  for (const [time, expected] of Object.entries({
    "08:00": "toWork",
    "09:59": "toWork",
    "10:00": "work",
    "17:59": "work",
    "18:00": "toIsland",
    "19:59": "toIsland",
  })) {
    assert.equal(at(day, time), expected, time)
  }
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
    for (const time of ["08:00", "09:59", "10:00", "17:59", "18:00", "19:59"])
      assert.equal(at(date, time), "play", date)
  }
})
test("evenings run until midnight and sleep lasts until 08:00 on all days", () => {
  for (const date of ["2026-12-30", "2026-12-25", "2026-12-26", "2026-12-27"]) {
    for (const time of ["20:00", "21:59", "22:00", "23:59"]) assert.equal(at(date, time), "evening", date)
    for (const time of ["00:00", "05:59", "06:00", "07:59"]) assert.equal(at(date, time), "sleep", date)
  }
  assert.equal(schedule(new Date("2026-12-31T14:59:59Z")).scene, "evening")
  assert.equal(schedule(new Date("2026-12-31T15:00:00Z")).scene, "sleep")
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
