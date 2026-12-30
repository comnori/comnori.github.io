import { bear } from "./bear"
import { box, oval, poly, smooth } from "./drawing"

const { sin, cos, PI } = Math
const seatX = 0.84
const bearYaw = 0.19
const monitorYaw = 0.52

// All headset parts use the same head-space projection as the glasses and ears.
function headphones(c, anchor, light) {
  c.save()
  c.lineCap = "round"
  c.beginPath()
  c.moveTo(...anchor(0.32, 0.24, -0.408))
  c.bezierCurveTo(...anchor(0.32, 0.51, -0.42), ...anchor(0.32, 0.51, 0.42), ...anchor(0.32, 0.24, 0.408))
  c.strokeStyle = "#142339"
  c.lineWidth = 0.111
  c.stroke()
  c.strokeStyle = "#405779"
  c.lineWidth = 0.045
  c.stroke()

  for (const side of [-1, 1]) {
    const [x, y] = anchor(0.322, 0.253, side * 0.378)
    const [u, v] = anchor(0.322, 0.04, side * 0.378)
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(x - u, v - y))
    c.scale(side, 1)
    oval(c, 0, 0, 0.188, 0.275, "#101c32")
    oval(c, 0.067, -0.006, 0.142, 0.255, "#2e425f")
    oval(c, 0.086, -0.01, 0.115, 0.216, light)
    oval(c, 0.08, -0.01, 0.085, 0.177, "#13263c")
    oval(c, 0.086, -0.025, 0.053, 0.115, "#425974")
    c.restore()
  }
  c.strokeStyle = "#16263d"
  c.lineWidth = 0.032
  c.beginPath()
  c.moveTo(...anchor(0.36, 0.148, 0.448))
  c.bezierCurveTo(...anchor(0.6, -0.13, 0.55), ...anchor(0.87, -0.15, 0.41), ...anchor(0.975, -0.159, 0.215))
  c.stroke()
  const [x, y] = anchor(0.975, -0.159, 0.215)
  box(c, x - 0.084, y - 0.05, 0.168, 0.1, 0.05, "#15273d")
  oval(c, x - 0.034, y, 0.021, 0.021, light)
  c.restore()
}

// Align the two grips with the animated paws, including their opposing lifts.
function controllerBack(c, [left, right], t, light) {
  c.save()
  c.translate((left[0] + right[0]) / 2, (left[1] + right[1]) / 2)
  c.rotate(Math.atan2(right[1] - left[1], right[0] - left[0]))
  c.scale(Math.hypot(right[0] - left[0], right[1] - left[1]), 1)

  // The control face points away from the camera. The shoulder triggers,
  // rear shell and the fingers curled around the grips are visible here.
  box(c, -0.42, -0.215, 0.84, 0.339, 0.096, "#13233b")
  box(c, -0.34, -0.194, 0.68, 0.28, 0.079, "#405879")
  box(c, -0.207, -0.088, 0.414, 0.168, 0.039, "#203451")
  box(c, -0.189, -0.072, 0.378, 0.138, 0.026, "#344b6a")
  box(c, -0.141, -0.157, 0.282, 0.032, 0.016, light)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const press = (1 + sin(t * 9 + side * 1.67)) / 2
    const trigger = -0.284 + 0.036 * press
    box(c, 0.243, trigger, 0.249, 0.151, 0.06, "#101c2d")
    box(c, 0.268, trigger + 0.018, 0.201, 0.031, 0.015, "#5b7290")
    c.beginPath()
    c.moveTo(0.218, -0.211)
    c.lineTo(0.419, -0.218)
    c.bezierCurveTo(0.591, -0.21, 0.641, 0.061, 0.61, 0.225)
    c.bezierCurveTo(0.592, 0.331, 0.467, 0.342, 0.391, 0.237)
    c.lineTo(0.246, 0.049)
    c.closePath()
    c.fillStyle = "#172941"
    c.fill()
    poly(c, "#304662", 0.265, -0.168, 0.432, -0.166, 0.549, 0.225, 0.451, 0.19, 0.256, -0.019)
    oval(c, 0.323, -0.113, 0.023, 0.023, "#15263c")
    c.rotate(-0.21)
    const fur = c.createLinearGradient(0.45, 0, 0.688, 0.128)
    fur.addColorStop(0, "#fff9ea")
    fur.addColorStop(1, side > 0 ? "#c3ccd0" : "#ede5d5")
    oval(c, 0.502, trigger + 0.18, 0.121, 0.072, fur)
    for (let i = 0; i < 3; i++) {
      const x = 0.487 + 0.021 * i
      const y = 0.013 + 0.087 * i
      oval(c, x, y, 0.115, 0.058, "#9baab7")
      oval(c, x, y - 0.014, 0.113, 0.056, fur)
    }
    c.restore()
  }
  c.restore()
}

// A single RGB sample drives the bear's reflected light and all the LEDs.
function screenColor(t) {
  return [0, 2, 4].map(offset => Math.round(145 + 109 * cos(1.65 * t + offset)))
}

function monitorBack(c, light) {
  c.save()
  c.translate(-1.27, -1.281)
  c.save()
  // The right edge is closer to the camera, so the display faces the bear.
  c.transform(cos(monitorYaw), 0.24 * sin(monitorYaw), 0, 1, 0, 0)
  box(c, -1.02, -0.671, 2.135, 1.305, 0.083, "#586f8b")
  box(c, -1.084, -0.636, 2.147, 1.303, 0.082, "#122138")
  box(c, -1.052, -0.609, 2.086, 1.206, 0.057, "#334962")
  poly(c, "#405975", -1.02, -0.603, 1.021, -0.603, 0.644, -0.25, -0.648, -0.25)
  poly(c, "#223652", -1.047, 0.356, -0.59, 0.023, 0.587, 0.023, 1.032, 0.356, 1.032, 0.577, -1.047, 0.577)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    poly(c, "#1c3048", 0.253, -0.126, 0.943, -0.452, 0.943, -0.186, 0.37, 0.145, 0.203, 0.145)
    for (let i = 0; i < 7; i++) box(c, 0.438 + 0.072 * i, 0.353 - 0.022 * i, 0.038, 0.135, 0.012, "#0f1e31")
    c.beginPath()
    c.moveTo(0.204, 0.051)
    c.lineTo(0.414, 0.051)
    c.lineTo(0.894, -0.227)
    c.strokeStyle = light
    c.lineWidth = 0.157
    c.globalAlpha = 0.16
    c.stroke()
    c.globalAlpha = 1
    c.lineWidth = 0.055
    c.stroke()
    c.restore()
  }
  // The hinge follows the panel, while the stand remains upright.
  oval(c, 0, 0, 0.353, 0.346, "#102036")
  oval(c, 0, 0, 0.304, 0.304, light)
  oval(c, 0, 0, 0.255, 0.255, "#20324c")
  oval(c, 0, 0, 0.19, 0.19, "#314962")
  oval(c, 0, 0.035, 0.084, 0.057, light)
  for (let i = -1.5; i <= 1.5; i++) oval(c, i * 0.059, -0.081 + i * i * 0.023, 0.023, 0.032, light)
  c.restore()
  box(c, -0.143, 0.097, 0.286, 0.976, 0.034, "#13233a")
  box(c, -0.096, 0.144, 0.152, 0.899, 0.026, "#3c536b")
  c.save()
  c.translate(0, 1.052)
  c.transform(cos(monitorYaw), 0.18 * sin(monitorYaw), -0.36, 1, 0, 0)
  poly(c, "#16283f", -0.139, -0.085, 0.139, -0.085, 0.591, 0.085, -0.591, 0.085)
  poly(c, "#415875", -0.106, -0.085, 0.12, -0.085, 0.534, 0.046, -0.526, 0.046)
  c.restore()
  c.restore()
}

// Key widths in units, from the number row down to the space bar.
const keyRows = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 5.5, 1.25, 1.25, 1.25, 1],
]

function keyboardAndMouse(c, t, paws) {
  c.save()
  // In desk coordinates, +x points to the bear's right and +y toward its body.
  const center = (paws[0][0] + paws[1][0]) / 2
  c.transform(-cos(bearYaw), -0.21 * sin(bearYaw), 2.1 * sin(bearYaw), -cos(bearYaw), center, -0.218)

  // Right-handed mouse, with the wheel and buttons toward the monitor.
  c.save()
  c.translate(1.206, -0.012)
  oval(c, 0, -0.016, 0.147, 0.171, "#8e533a")
  oval(c, 0, 0, 0.139, 0.165, "#162a42")
  oval(c, 0, 0.023, 0.127, 0.134, "#415c79")
  box(c, -0.009, -0.15, 0.018, 0.128, 0.008, "#162a42")
  box(c, -0.024, -0.106, 0.048, 0.079, 0.019, "#6ee6ed")
  c.restore()

  box(c, -1.009, -0.208, 2.018, 0.113, 0.043, "#102037")
  poly(c, "#273b56", -1.01, -0.168, 1.01, -0.168, 0.848, 0.216, -0.848, 0.216)
  const press = Math.floor((t * 14) / PI)
  const activeX = (center - paws[press % 2][0]) / cos(bearYaw)
  keyRows.forEach((keys, row) => {
    const pitch = 0.134 - 0.005 * row
    const y = -0.155 + row * 0.073
    let x = -7 * pitch
    keys.forEach((width, index) => {
      const w = pitch * width - 0.017
      const active = row === 1 + (press % 3) && x <= activeX && activeX < x + pitch * width
      const accent = (row === 0 && !index) || (row === 2 && index === keys.length - 1)
      const color = active ? "#54eee5" : accent ? "#ffa968" : width >= 1.25 && width < 5 ? "#7098b5" : "#dfecf1"
      box(c, x, y, w, 0.068, 0.012, "#52718c")
      box(c, x, y + (active ? 0 : 0.018), w, 0.05, 0.01, color)
      x += pitch * width
    })
  })
  c.restore()
  // Draw the tips of the paws over the keycaps.
  for (const [x, y] of paws) {
    oval(c, x, y + 0.031, 0.154, 0.117, "#fff7e7")
    for (let i = -1; i <= 1; i++) {
      const u = x + i * 0.089
      const v = y + 0.12 - i * i * 0.023
      oval(c, u, v, 0.07, 0.081, "#a5b1bc")
      oval(c, u, v - 0.022, 0.069, 0.088, i > 0 ? "#e8e4d9" : "#fff7e7")
    }
  }
}

function chair(c, movie) {
  const edge = movie ? "#7b2437" : "#19304b"
  const cushion = movie ? "#dc494c" : "#2d4667"
  box(c, -0.975, -1.964, 1.95, 2.16, 0.355, edge)
  box(c, -0.91, -1.89, 1.82, 2.06, 0.3, cushion)
  for (const side of [-1, 1]) box(c, side * 0.79 - 0.048, -1.59, 0.096, 1.45, 0.045, movie ? "#f8785c" : "#4b748c")
}

export function atDesk(c, unit, t, night, playing) {
  c.scale(0.95, 0.95)
  const screen = playing ? screenColor(t) : null
  const light = playing ? "rgb(" + screen + ")" : "#73d5ee"
  oval(c, 0, 0.338, 2.27, 0.178, night ? "#102b5266" : "#4b85a34d")
  for (const x of [-1.85, 1.85]) box(c, x - 0.1, -0.14, 0.2, 0.51, 0.038, "#243b51")
  const rock = 0.066 * sin(t * 3)
  box(c, 0.75, 0.08, 0.18, 0.27, 0.033, "#162c45")
  box(c, 0.27, 0.286, 1.15, 0.078, 0.039, "#19304b")
  c.save()
  c.translate(seatX, 0)
  chair(c, false)
  const { anchor, paws } = bear(c, unit * 0.95, {
    angle: PI / 2 - bearYaw,
    breath: 0.025 * sin(3 * t),
    seated: {
      turn: -0.083 + 0.058 * sin(3 * t),
      tilt: 0.14 + 0.057 * cos(t * 3),
      tap: playing ? 0.025 * sin(9 * t) + rock : 0.063 * sin(t * 14),
      hold: playing ? { height: 0.974 + 0.033 * sin(4 * t), width: 0.53 } : { height: 0.69, width: 0.39 },
      glasses: !playing,
      screen,
    },
  })
  box(c, -0.97, 0.054, 1.93, 0.16, 0.076, "#203858")
  if (playing) headphones(c, anchor, light)
  c.restore()

  box(c, -2.26, -0.003, 4.53, 0.181, 0.046, "#29354c")
  poly(c, "#c88055", -2.12, -0.475, 2.1, -0.475, 2.27, 0.022, -2.26, 0.022)
  box(c, -2.19, 0.034, 4.385, 0.047, 0.02, light)
  monitorBack(c, light)
  // Both devices follow the paws above the desk's back edge.
  c.save()
  c.translate(seatX, 0)
  if (playing) controllerBack(c, paws, t, light)
  else keyboardAndMouse(c, t, paws)
  c.restore()
}

// A short silent film: a balloon drifting over layers of mountains.
function film(c, t) {
  c.save()
  c.translate(-1.074, -1.306)
  box(c, -1.318, -0.942, 2.636, 1.925, 0.059, "#162741")
  box(c, -1.357, -0.963, 2.714, 0.091, 0.045, "#3d505f")
  box(c, -1.357, 0.896, 2.714, 0.091, 0.045, "#3d505f")
  c.beginPath()
  c.rect(-1.228, -0.698, 2.456, 1.396)
  c.clip()
  const sky = c.createLinearGradient(0, -0.7, 0, 0.7)
  sky.addColorStop(0, "#53488b")
  sky.addColorStop(0.6, "#f78176")
  sky.addColorStop(1, "#ffdc86")
  c.fillStyle = sky
  c.fillRect(-1.23, -0.7, 2.46, 1.4)
  oval(c, 0.68, 0.062, 0.29, 0.29, "#ffe8a9")
  for (let layer = 0; layer < 3; layer++) {
    for (let i = 0; i < 9; i++) {
      const x = 1.9 - ((t * (0.05 + layer * 0.053) + i * 0.57) % 4.56)
      const peak = 0.06 + 0.18 * layer + 0.18 * sin(9 * i + layer)
      poly(c, ["#a74969", "#653f69", "#302f54"][layer], x - 0.9, 0.72, x, peak, x + 0.9, 0.72)
    }
  }
  c.translate(-0.28 + 0.46 * sin(t * 0.48), -0.22 + 0.107 * cos(t * 1.7))
  poly(c, "#af3436", -0.18, 0.094, 0.18, 0.094, 0.052, 0.263, -0.052, 0.263)
  oval(c, 0, 0, 0.199, 0.194, "#f05039")
  oval(c, 0, 0, 0.129, 0.201, "#ffcb5d")
  oval(c, 0, 0, 0.057, 0.205, "#f05039")
  box(c, -0.053, 0.297, 0.106, 0.079, 0.017, "#603644")
  c.restore()
}

export function movie(c, unit, t, night) {
  c.scale(0.94, 0.94)
  oval(c, 0, 0.26, 2.37, 0.187, night ? "#16294275" : "#497ca443")
  box(c, -1.16, -0.7, 0.17, 0.91, 0.04, "#23344d")
  box(c, -1.71, 0.15, 1.29, 0.11, 0.046, "#213044")
  film(c, t)
  c.translate(1.24, 0)
  chair(c, true)
  const snack = smooth(t % 5, 1.2, 1.95) - smooth(t % 5, 2.35, 3.1)
  const { mouth } = bear(c, unit * 0.94, {
    angle: 1.295,
    breath: 0.018 * sin(t * 3),
    seated: {
      turn: -0.112 + 0.043 * sin(t * 2),
      tilt: 0.09 - 0.12 * snack + 0.023 * cos(t * 3),
      hold: { height: 0.78, width: 0.513 },
      sip: snack,
      glasses: false,
      screen: [255, 150 + 40 * sin(t * 1.6), 104],
    },
  })
  if (snack && t % 5 < 2.35) {
    const kernel = 1 - smooth(t % 5, 1.97, 2.29)
    const x = -0.12 + (mouth[0] + 0.12) * snack
    const y = -0.88 + (mouth[1] + 0.88) * snack
    oval(c, x, y, 0.081 * kernel, 0.072 * kernel, "#ffcd6f")
    oval(c, x + 0.02, y - 0.044, 0.061 * kernel, 0.052 * kernel, "#fff4bf")
  }
  box(c, -1.007, -0.31, 2.047, 0.66, 0.191, "#97243b")
  for (const x of [-1.162, 0.74]) {
    box(c, x, -0.564, 0.446, 0.85, 0.148, "#ac2c3a")
    box(c, x, -0.579, 0.446, 0.239, 0.119, "#f4554f")
  }
  c.translate(-0.39, -0.03)
  poly(c, "#fff6dd", -0.44, -0.754, 0.44, -0.754, 0.31, 0.103, -0.31, 0.103)
  for (let i = -2; i <= 2; i++)
    poly(
      c,
      "#e54336",
      i * 0.172 - 0.044,
      -0.75,
      i * 0.172 + 0.044,
      -0.75,
      i * 0.121 + 0.033,
      0.102,
      i * 0.121 - 0.033,
      0.102,
    )
  for (let j = 0; j < 15; j++)
    oval(c, 0.098 * (j % 8) - 0.326, -0.76 - 0.15 * sin(j * 2.62) ** 2, 0.087, 0.092, j % 2 ? "#ffd478" : "#fff1bb")
  box(c, -0.465, -0.766, 0.93, 0.078, 0.033, "#fff7e6")
}
