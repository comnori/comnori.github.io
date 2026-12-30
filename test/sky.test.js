import assert from "node:assert/strict"
import { test } from "node:test"
import { skyPosition, sunrise, sunset } from "../src/sky.js"

const desktop = { width: 1280, height: 698, introLeft: 115, introTop: 144, headerBottom: 66 }
const phone = { width: 390, height: 722, introTop: 120, headerBottom: 69, mobile: true }

test("the sun and moon rise on the right, pass overhead and set on the left", () => {
  for (const view of [desktop, phone]) {
    for (const start of [sunrise, sunset]) {
      const at = offset => skyPosition((start * 60 + offset) % 1440, view)
      let previous = at(0)
      assert.ok(previous.x > view.width * 0.9)
      assert.equal(at(360).x, view.width / 2)
      for (let m = 1; m < 720; m++) {
        const next = at(m)
        assert.ok(next.x < previous.x)
        assert.ok(m <= 360 ? next.y <= previous.y : next.y >= previous.y)
        assert.ok(next.x >= next.radius && next.x + next.radius <= view.width)
        assert.ok(next.y > next.radius)
        previous = next
      }
      assert.ok(previous.x < view.width * 0.1)
    }
  }
})

test("the moon continues across midnight and theme overrides preserve the clock position", () => {
  assert.ok(skyPosition(1439, desktop).x > skyPosition(0, desktop).x)
  assert.ok(skyPosition(0, desktop).x > skyPosition(1, desktop).x)
  assert.deepEqual(skyPosition(14 * 60, desktop), skyPosition(2 * 60, desktop))
  assert.equal(skyPosition(8 * 60, desktop).progress, 0)
  assert.equal(skyPosition(20 * 60, desktop).progress, 0)
})

test("the overhead arc clears the profile on desktop and phone", () => {
  for (const view of [desktop, phone]) {
    const left = view.mobile ? view.width / 2 - 87 : view.introLeft
    const right = view.mobile ? view.width / 2 + 87 : view.width / 2
    for (let minutes = 480; minutes < 1200; minutes++) {
      const { x, y, radius } = skyPosition(minutes, view)
      const gap = Math.hypot(Math.max(0, left - x, x - right), Math.max(0, view.introTop - y))
      assert.ok(gap > radius)
    }
  }
})
