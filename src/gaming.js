import { bear } from "./bear"
import { box, oval, poly, smooth } from "./drawing"

const { sin, cos, PI } = Math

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
function controller(c, [left, right], t, light) {
  c.save()
  c.translate((left[0] + right[0]) / 2, (left[1] + right[1]) / 2)
  c.rotate(Math.atan2(right[1] - left[1], right[0] - left[0]))
  c.scale(Math.hypot(right[0] - left[0], right[1] - left[1]), 1)

  // Curved grips, shoulder buttons and the recessed bridge between both hands.
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    box(c, 0.245, -0.29, 0.238, 0.127, 0.052, "#101c2d")
    c.beginPath()
    c.moveTo(-0.006, -0.235)
    c.lineTo(0.368, -0.239)
    c.bezierCurveTo(0.61, -0.238, 0.614, 0.03, 0.623, 0.218)
    c.bezierCurveTo(0.627, 0.342, 0.493, 0.369, 0.411, 0.27)
    c.lineTo(0.275, 0.106)
    c.lineTo(-0.006, 0.106)
    c.fillStyle = "#15243f"
    c.fill()
    c.restore()
  }
  box(c, -0.554, -0.228, 1.108, 0.302, 0.138, "#465e82")
  box(c, -0.173, -0.201, 0.346, 0.108, 0.04, "#1b2d46")
  box(c, -0.109, -0.155, 0.218, 0.036, 0.017, light)
  box(c, -0.423, -0.129, 0.18, 0.06, 0.012, "#102138")
  box(c, -0.363, -0.189, 0.06, 0.18, 0.012, "#102138")
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    oval(
      c,
      0.333 + 0.085 * cos(a),
      -0.1 + 0.074 * sin(a),
      0.036,
      0.036,
      ["#fa8072", "#6ae8bc", "#86c8ff", "#ffcf55"][i],
    )
  }
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    oval(c, 0.168, 0.017, 0.086, 0.076, "#101e34")
    oval(c, 0.168 + 0.012 * sin(5 * t), -0.001, 0.061, 0.046, "#253958")
    // Wrap the tips of each paw around the handle, leaving the controls exposed.
    const press = (1 + sin(t * 9 + side * 1.67)) / 2
    c.rotate(-0.21)
    const fur = c.createLinearGradient(0.45, 0, 0.688, 0.128)
    fur.addColorStop(0, "#fff9ea")
    fur.addColorStop(1, side > 0 ? "#c3ccd0" : "#ede5d5")
    oval(c, 0.501 - press * 0.029, 0.015 + press * 0.026, 0.114, 0.068, fur)
    for (let i = 0; i < 3; i++) {
      const x = 0.537 + 0.014 * i
      const y = 0.11 + 0.069 * i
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
  c.translate(-1.192, -1.281)
  // Faceted rear housing, vents and light strips on both sides of the mount.
  c.save()
  c.transform(1, -0.066, 0, 1, 0, 0)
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
  c.restore()
  // The upright and its hinge are in front of the backplate.
  oval(c, 0, 0, 0.353, 0.346, "#102036")
  oval(c, 0, 0, 0.304, 0.304, light)
  oval(c, 0, 0, 0.255, 0.255, "#20324c")
  box(c, -0.143, 0.097, 0.286, 0.976, 0.034, "#13233a")
  box(c, -0.096, 0.144, 0.152, 0.899, 0.026, "#3c536b")
  oval(c, 0, 0, 0.19, 0.19, "#314962")
  oval(c, 0, 0.035, 0.084, 0.057, light)
  for (let i = -1.5; i <= 1.5; i++) oval(c, i * 0.059, -0.081 + i * i * 0.023, 0.023, 0.032, light)
  poly(c, "#16283f", -0.139, 0.967, 0.139, 0.967, 0.591, 1.137, -0.591, 1.137)
  poly(c, "#415875", -0.106, 0.967, 0.12, 0.967, 0.534, 1.098, -0.526, 1.098)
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

function keyboard(c, t, paws) {
  c.save()
  c.translate(0.65, -0.235)
  box(c, -1.009, 0.12, 2.018, 0.136, 0.048, "#102037")
  poly(c, "#273b56", -1.01, 0.186, -0.848, -0.218, 0.848, -0.218, 1.01, 0.186)
  const typingSide = sin(t * 14) < 0 ? 1 : 0
  const press = Math.floor((t * 14) / PI)
  keyRows.forEach((keys, row) => {
    const pitch = 0.113 + 0.005 * row
    const y = -0.216 + row * 0.079
    let x = -7 * pitch
    keys.forEach((width, index) => {
      const w = pitch * width - 0.017
      const active = row === 1 + (press % 3) && index === 2 + 5 * typingSide + (press % 2)
      const accent = (row === 0 && !index) || (row === 2 && index === keys.length - 1)
      const color = active ? "#54eee5" : accent ? "#ffa968" : width >= 1.25 && width < 5 ? "#7098b5" : "#dfecf1"
      box(c, x, y, w, 0.072, 0.012, "#52718c")
      box(c, x, y + (active ? 0.02 : 0), w, 0.05, 0.01, color)
      x += pitch * width
    })
  })
  c.restore()
  // Draw the leading edge of each paw over the top rows as the keys depress.
  for (const [x, y] of paws) {
    for (let i = -1; i <= 1; i++) {
      const u = 0.84 + x + i * 0.089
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
  c.translate(0.84, 0)
  chair(c, false)
  const { anchor, paws } = bear(c, unit * 0.95, {
    angle: 1.39,
    breath: 0.025 * sin(3 * t),
    seated: {
      turn: -0.083 + 0.058 * sin(3 * t),
      tilt: 0.14 + 0.057 * cos(t * 3),
      tap: playing ? 0.025 * sin(9 * t) + rock : 0.063 * sin(t * 14),
      hold: playing ? { height: 0.974 + 0.033 * sin(4 * t), width: 0.53 } : { height: 0.715, width: 0.39 },
      glasses: !playing,
      screen,
    },
  })
  box(c, -0.97, 0.054, 1.93, 0.16, 0.076, "#203858")
  if (playing) {
    headphones(c, anchor, light)
    controller(c, paws, t, light)
  }
  c.restore()

  box(c, -2.26, -0.003, 4.53, 0.181, 0.046, "#29354c")
  poly(c, "#c88055", -2.12, -0.42, 2.1, -0.42, 2.27, 0.022, -2.26, 0.022)
  box(c, -2.19, 0.034, 4.385, 0.047, 0.02, light)
  monitorBack(c, light)
  if (!playing) {
    keyboard(c, t, paws)
    oval(c, 1.862, -0.165, 0.14, 0.114, "#304056")
    box(c, 1.85, -0.242, 0.024, 0.069, 0.01, light)
  }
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
