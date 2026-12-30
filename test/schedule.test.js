import assert from "node:assert/strict"
import { test } from "node:test"
import { schedule } from "../src/schedule.js"

const at = (date, time) => schedule(new Date(date + "T" + time + ":00+09:00")).scene

test("Seoul time, including the date change from UTC", () => {
  assert.deepEqual(schedule(new Date("2026-12-29T15:01:00Z")), { date: "2026-12-30", time: "00:01", scene: "sleep" })
})
test("work from 10:00 inclusive to 18:00 exclusive on weekdays", () => {
  const day = "2026-12-30"
  for (const [time, expected] of Object.entries({
    "06:00": "fish",
    "09:59": "fish",
    "10:00": "work",
    "17:59": "work",
    "18:00": "fish",
    "21:59": "fish",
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
    for (const time of ["06:00", "12:00", "21:59"]) assert.equal(at(date, time), "play", date)
  }
})
test("bedtime takes priority over all activities", () => {
  for (const date of ["2026-12-30", "2026-12-25", "2026-12-26"]) {
    for (const time of ["22:00", "23:59", "00:00", "05:59"]) assert.equal(at(date, time), "sleep")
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
