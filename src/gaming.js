import { bear } from "./bear"
import { box, oval, poly, smooth } from "./drawing"

const { sin, cos, PI } = Math

function headphones(c, anchor) {
  const [x, y] = anchor(0.32, 0.32, 0)
  c.lineWidth = 0.092
  c.strokeStyle = "#223755"
  c.beginPath()
  c.ellipse(x, y + 0.32, 0.68, 0.61, 0, PI, 2 * PI)
  c.stroke()
  for (const side of [-1, 1]) {
    const [u, v] = anchor(0.39, 0.1, side * 0.45)
    oval(c, u, v, 0.158, 0.257, "#1c3048")
    oval(c, u + side * 0.065, v, 0.12, 0.223, "#0f8ca7")
    oval(c, u + side * 0.095, v - 0.005, 0.079, 0.164, "#52d9e6")
    oval(c, u + side * 0.115, v, 0.035, 0.068, "#dffff4")
  }
  const [earX, earY] = anchor(0.39, 0.1, 0.45)
  c.strokeStyle = "#203550"
  c.lineWidth = 0.032
  c.beginPath()
  c.moveTo(earX, earY + 0.08)
  c.quadraticCurveTo(earX + 0.11, earY + 0.61, earX - 0.42, earY + 0.64)
  c.stroke()
  box(c, earX - 0.52, earY + 0.585, 0.21, 0.106, 0.053, "#1c3048")
  oval(c, earX - 0.47, earY + 0.64, 0.022, 0.022, "#60ffe9")
}

function controller(c, t, roll) {
  c.save()
  c.translate(-0.189, -0.71)
  c.rotate(-roll)
  const body = "#233759"
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.rotate(0.29)
    box(c, 0.22, -0.38, 0.37, 0.73, 0.18, body)
    box(c, 0.25, -0.35, 0.31, 0.63, 0.15, "#40577d")
    c.restore()
  }
  box(c, -0.62, -0.267, 1.24, 0.39, 0.18, body)
  box(c, -0.59, -0.245, 1.18, 0.318, 0.148, "#465f85")
  box(c, -0.471, -0.115, 0.237, 0.071, 0.012, "#10233e")
  box(c, -0.387, -0.199, 0.071, 0.237, 0.012, "#10233e")
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    const press = Math.floor(t * 6) % 4 === i
    oval(
      c,
      0.35 + 0.105 * cos(a),
      -0.076 + 0.105 * sin(a),
      0.047,
      0.047,
      press ? "#fff" : ["#ff685a", "#65e7d6", "#80bbff", "#ffc957"][i],
    )
  }
  box(c, -0.1, -0.153, 0.2, 0.045, 0.022, "#66ffed")
  c.restore()
}

// The same RGB sample lights the game, the desk edge and the facets of the head.
function screenColor(t) {
  return [0, 2, 4].map(offset => Math.round(145 + 109 * cos(1.65 * t + offset)))
}

function arcade(c, t, color) {
  c.save()
  c.scale(1.53, 1.47)
  const sky = c.createLinearGradient(0, -0.36, 0, 0.35)
  sky.addColorStop(0, "rgb(" + color + ")")
  sky.addColorStop(1, "#242469")
  box(c, -0.61, -0.35, 1.22, 0.7, 0.024, sky)
  for (let i = 0; i < 14; i++) {
    const x = 0.58 - ((t * 0.14 + i * 0.365) % 1.16)
    oval(c, x, -0.14 + 0.14 * cos(i * 2.45), 0.009, 0.009, "#ffffffb5")
  }
  for (let i = 0; i < 12; i++) {
    const x = 0.61 - ((t * 0.34 + i * 0.148) % 1.48)
    const h = 0.11 + 0.054 * sin(i * 5)
    box(c, x, 0.244 - h, 0.16, h, 0, "#191f59aa")
  }
  box(c, -0.61, 0.248, 1.22, 0.112, 0, "#151844")
  box(c, -0.61, 0.234, 1.22, 0.018, 0, "#86ffff")
  for (let i = 0; i < 3; i++) oval(c, -0.526 + i * 0.056, -0.276, 0.017, 0.017, "#ffdf80")
  const phase = t % 2
  const leap = sin(PI * smooth(phase, 0.5, 1.56))
  const hit = smooth(phase, 0.9, 1.08)
  c.save()
  c.translate(-0.26, 0.1 - 0.25 * leap)
  poly(c, "#ff7a50", -0.138, 0, -0.21, -0.083, -0.21, 0.085)
  poly(c, "#ffb343", -0.16, 0, -0.03, -0.094, 0.09, -0.094, 0.166, 0, 0.1, 0.082, -0.065, 0.082)
  box(c, 0.066, -0.052, 0.043, 0.047, 0, "#193250")
  c.restore()
  c.translate(0.47 - 0.7 * Math.min(phase, 1), -0.147)
  if (hit < 1) {
    c.scale(1 - hit, 1 - hit)
    poly(
      c,
      "#ffdf62",
      0,
      -0.12,
      0.037,
      -0.046,
      0.12,
      -0.03,
      0.057,
      0.02,
      0.074,
      0.108,
      0,
      0.062,
      -0.074,
      0.108,
      -0.057,
      0.02,
      -0.12,
      -0.03,
      -0.037,
      -0.046,
    )
  } else {
    const radius = 0.22 * smooth(phase, 1, 1.65)
    c.globalAlpha = 1 - smooth(phase, 1.2, 1.7)
    for (let i = 0; i < 6; i++) oval(c, radius * cos((i * PI) / 3), radius * sin((i * PI) / 3), 0.026, 0.026, "#ffed7f")
  }
  c.restore()
}

function editor(c, t) {
  box(c, -0.94, -0.52, 1.88, 1.04, 0.03, "#142239")
  box(c, -0.94, -0.52, 1.88, 0.122, 0.018, "#314461")
  const colors = ["#ec80bd", "#8cdaf6", "#ffd185", "#95e495", "#bac4ff"]
  for (let i = 0; i < 3; i++) oval(c, -0.86 + i * 0.074, -0.46, 0.021, 0.021, colors[i])
  box(c, -0.935, -0.397, 0.35, 0.905, 0, "#1e334e")
  const line = Math.floor(t * 1.4) % 8
  for (let i = 0; i < 8; i++) {
    const y = -0.323 + i * 0.106
    box(c, -0.856, y, 0.19 + 0.037 * sin(i * 4), 0.031, 0.014, "#6282a6")
    if (i > line) continue
    let x = -0.49 + [0, 1, 1, 2, 2, 1, 1, 0][i] * 0.118
    for (let j = 0; j < 4; j++) {
      const length = 0.167 + 0.103 * cos(j * 8 + i * 5)
      const typed = i === line ? smooth((t * 1.4) % 1, j / 4, (j + 1) / 4) : 1
      if (typed) box(c, x, y, length * typed, 0.045, 0.011, colors[(i + j) % 5])
      x += (length + 0.055) * typed
    }
    if (i === line) box(c, x, y - 0.019, 0.018, 0.087, 0, "#fff")
  }
  box(c, -0.925, 0.461, 1.85, 0.05, 0, "#2389b4")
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
  const roll = 0.086 * sin(t * 3)
  box(c, 0.75, 0.08, 0.18, 0.27, 0.033, "#162c45")
  box(c, 0.27, 0.286, 1.15, 0.078, 0.039, "#19304b")
  c.save()
  c.translate(0.84, 0)
  chair(c, false)
  const { anchor } = bear(c, unit * 0.95, {
    angle: 1.39,
    breath: 0.025 * sin(3 * t),
    seated: {
      turn: -0.083 + 0.058 * sin(3 * t),
      tilt: 0.14 + 0.057 * cos(t * 3),
      tap: playing ? 0.034 * sin(9 * t) + 0.65 * roll : 0.063 * sin(t * 14),
      hold: playing ? { height: 0.944, width: 0.69 } : { height: 0.59, width: 0.39 },
      glasses: !playing,
      screen,
    },
  })
  box(c, -0.97, 0.054, 1.93, 0.16, 0.076, "#203858")
  if (playing) {
    headphones(c, anchor)
    controller(c, t, roll)
  }
  c.restore()

  // The monitor is angled toward the bear. Its side and stand sit on the desk.
  box(c, -2.26, -0.16, 4.53, 0.238, 0.046, "#29354c")
  poly(c, "#c88055", -2.12, -0.34, 2.1, -0.34, 2.27, -0.127, -2.26, -0.127)
  box(c, -2.19, -0.115, 4.385, 0.047, 0.02, light)
  box(c, -1.41, -0.825, 0.225, 0.61, 0.04, "#273b53")
  box(c, -1.84, -0.257, 1.08, 0.076, 0.032, "#13263e")
  if (!playing) {
    poly(c, "#26364c", -0.22, -0.332, 1.33, -0.332, 1.46, -0.147, -0.31, -0.147)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 2; j++)
        box(
          c,
          -0.16 + i * 0.12,
          -0.309 + j * 0.078,
          0.1,
          0.046,
          0.011,
          i === Math.floor(t * 7) % 12 ? "#fff" : "#7babcd",
        )
    oval(c, 1.71, -0.241, 0.14, 0.088, "#304056")
    box(c, 1.698, -0.3, 0.024, 0.069, 0.01, light)
  }
  c.save()
  c.transform(1, 0.071, 0, 1, -1.287, -1.32)
  box(c, -1.089, -0.636, 2.115, 1.311, 0.094, "#536680")
  box(c, -1.018, -0.636, 2.055, 1.311, 0.077, "#152338")
  box(c, -0.96, -0.55, 1.92, 1.095, 0.025, "#071932")
  oval(c, 0.867, 0.603, 0.023, 0.023, light)
  c.beginPath()
  c.roundRect(-0.936, -0.516, 1.872, 1.032, 0.023)
  c.clip()
  if (playing) arcade(c, t, screen)
  else editor(c, t)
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
