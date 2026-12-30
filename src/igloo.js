import { bear } from "./bear"
import { mix, smooth, box, oval, poly } from "./drawing"

const { sin, cos, PI } = Math

// Ice bricks follow the curvature of the dome, with alternating joints.
function dome(c) {
  oval(c, 0.24, 0.06, 2.57, 0.29, "#28557e32")
  const colors = ["#fbfefb", "#e9f5fa", "#d0e9f4", "#b4d8e9", "#94bfd9"]
  function point(r, a) {
    const y = r / 8
    return [2.36 * Math.sqrt(1 - y * y) * sin(a), -3.23 * y + 0.085 * cos(a) * (1 - y * y)]
  }
  c.lineWidth = 0.014
  c.strokeStyle = "#92b9d480"
  c.lineJoin = "round"
  for (let r = 0; r < 8; r++) {
    const count = 12 - Math.floor(r * 0.75)
    const angle = i => PI * (Math.min(1, Math.max(0, (i - (r % 2) * 0.5) / count)) - 0.5)
    for (let i = 0; i < count + (r % 2); i++) {
      const a = angle(i),
        b = angle(i + 1)
      const light = Math.min(4, Math.max(0, Math.round((a + b) * 0.87 + 2 - r * 0.28 + sin(i * 21 + r) * 0.39)))
      poly(c, colors[light], ...point(r, a), ...point(r, b), ...point(r + 1, b), ...point(r + 1, a))
      c.stroke()
    }
  }
  poly(c, "#f7feff", -0.68, -3.005, -0.26, -3.206, 0, -3.25, 0.26, -3.206, 0.68, -3.005, 0.14, -3.088, -0.21, -3.043)
}

function arch(c, x, y, rx, height, fill) {
  c.beginPath()
  c.moveTo(x - rx, y)
  c.ellipse(x, y - height + rx, rx, rx, 0, PI, 2 * PI)
  c.lineTo(x + rx, y)
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

function island(c) {
  poly(c, "#549fbc", -3, 0.03, -2, 0.4, 6, 0.44, 6, -0.62, 3, -0.72, -1.7, -0.51)
  poly(c, "#a4d2e4", -3, 0.03, -2, 0.4, 1, 0.52, -0.9, 0.78, -2.86, 0.43)
  poly(c, "#f7fcff", -3, 0.03, -1.86, -0.53, 5, -0.82, 7, 0.42, -0.92, 0.61)
  dome(c)
  arch(c, -0.62, 0.14, 0.9, 1.56, "#afd2e5")
  arch(c, -0.82, 0.17, 0.85, 1.49, "#f7feff")
  arch(c, -0.82, 0.17, 0.63, 1.23, "#345775")
  arch(c, -0.77, 0.17, 0.51, 1.14, "#754538")
  arch(c, -0.75, 0.17, 0.43, 1.07, "#ffd58c")
  oval(c, 0.72, -1.53, 0.405, 0.405, "#f8ffff")
  oval(c, 0.72, -1.53, 0.32, 0.32, "#7c9fb7")
  oval(c, 0.72, -1.53, 0.275, 0.275, "#ffda8d")
  box(c, 0.69, -1.8, 0.06, 0.55, 0, "#ae7860")
  box(c, 0.45, -1.56, 0.55, 0.06, 0, "#ae7860")
}

// The rocky island on the left and the igloo on the right stay in place
// for both journeys. The waterline slopes slightly toward the horizon.
export function coast(c, w, h, mobile) {
  const unit = Math.min(w * (mobile ? 0.091 : 0.055), h * (mobile ? 0.067 : 0.078))
  const cx = w * (mobile ? 0.762 : 0.78)
  const cy = h * (mobile ? 0.718 : 0.7)
  const shoreX = w * 0.205
  const shoreY = h * 0.765
  c.save()
  c.translate(cx, cy)
  c.scale(unit, unit)
  island(c)
  c.restore()

  c.save()
  c.translate(shoreX, shoreY)
  c.scale(unit, unit)
  const left = -shoreX / unit
  poly(c, "#579abd", left, 0.47, left, -0.36, -0.42, -0.22, 0.22, 0.05, -0.17, 0.38, -1.11, 0.54)
  poly(c, "#b6dfed", 0.22, 0.05, -0.17, 0.38, -1.11, 0.54, -0.67, 0.25)
  poly(c, "#effaff", left, 0.3, left, -0.42, -0.77, -0.38, 0.22, 0.05, -0.67, 0.25)
  poly(c, "#fff", left, -0.42, -0.77, -0.38, -1.12, -0.06, left, 0.08)
  const rock = (x, y, r) => {
    c.save()
    c.translate(x, y)
    c.scale(r, r)
    poly(c, "#49708b", -0.89, 0, -0.36, -0.88, 0.29, -0.78, 0.82, -0.18, 0.45, 0.12)
    poly(c, "#7f9fb5", -0.89, 0, -0.36, -0.88, 0.29, -0.78, 0.04, -0.01)
    poly(c, "#f8ffff", -0.64, -0.52, -0.36, -0.88, 0.29, -0.78, 0.58, -0.45, 0.16, -0.54, -0.08, -0.4)
    c.restore()
  }
  box(c, left + 0.66, -1.74, 0.05, 1.52, 0.02, "#735444")
  poly(c, "#e56340", left + 0.7, -1.73, left + 1.5, -1.53, left + 0.7, -1.3)
  poly(c, "#ffbe61", left + 0.7, -1.73, left + 1.5, -1.53, left + 0.7, -1.57)
  rock(left + 0.32, -0.2, 0.94)
  rock(left + 0.89, -0.13, 0.54)
  rock(left + 0.11, 0.04, 0.36)
  c.restore()
  return { unit, cx, cy, shoreX, shoreY }
}

export function commute(c, t, route, returning, journey) {
  const { unit, cx, cy, shoreX, shoreY } = route
  // Only the strokes and water use animation time. Position follows the clock.
  const progress = returning ? 1 - journey : journey
  const onShore = 1 - smooth(progress, 0, 0.075)
  const atDoor = smooth(progress, 0.9, 1)
  const swim = smooth(progress, 0.018, 0.075) - smooth(progress, 0.9, 0.96)
  const x = mix(shoreX + unit * (0.48 - 1.31 * onShore), cx - unit * (3.28 - 2.46 * atDoor), progress)
  const y =
    mix(shoreY, cy + 0.19 * unit, progress) + swim * unit * (0.58 + 0.25 * sin(progress * PI) + 0.05 * sin(t * 5))
  const size = unit * (1.12 - 0.47 * onShore - 0.61 * atDoor)
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  if (swim > 0) {
    for (let i = 0; i < 4; i++) {
      const v = (t * 1.5 + i * 0.25) % 1
      c.strokeStyle = "rgba(238,255,255," + swim * (1 - v) * 0.8 + ")"
      c.lineWidth = 0.046
      c.beginPath()
      c.ellipse((returning ? 1.96 : -1.96) * v, 0.01, 0.78 + v, 0.11 + 0.28 * v, 0, 0, 2 * PI)
      c.stroke()
    }
  }
  if (swim < 1) oval(c, 0, 0.02, 1.3, 0.16 * (1 - swim), "#567e9950")
  c.save()
  if (swim > 0) {
    c.beginPath()
    c.rect(-3, -4, 6, 4 + 0.45 * (1 - swim))
    c.clip()
  }
  c.translate(0, swim * 1.47)
  bear(c, size, {
    angle: returning ? 0.24 + 1.28 * atDoor : PI - 0.24 + 1.81 * atDoor,
    swim,
    phase: t * 7,
    stride: 0.85 * (1 - swim) * smooth(Math.min(progress, 1 - progress), 0, 0.02),
    breath: 0.045 * sin(5 * t),
  })
  c.restore()
  if (swim > 0) {
    for (let i = 0; i < 12; i++) {
      const v = (t * 1.8 + i * 0.19) % 1
      const a = i % 2 ? -1 : 1
      oval(c, a * (1.23 + 0.46 * v), -1.32 * v * (1 - v) * swim, 0.05 * (1 - v), 0.07 * (1 - v), "#dbfaff")
      oval(c, -1.35 + i * 0.26, 0.038 * sin(i + 5 * t), 0.16 * swim, 0.04 * swim, "#f1ffffcf")
    }
  }
  c.restore()
  return returning ? "섬으로 퇴근 중" : "이글루로 출근 중"
}

// Cutaway view of the same dome.
export function study(c) {
  dome(c)
  arch(c, 0, 0.01, 1.96, 2.93, "#7697aa")
  arch(c, 0, 0.02, 1.86, 2.83, "#384e62")
  const glow = c.createRadialGradient(-0.08, -1.56, 0.5, 0, -1.5, 2.12)
  glow.addColorStop(0, "#ffddaa")
  glow.addColorStop(0.75, "#b67f61")
  glow.addColorStop(1, "#785048")
  arch(c, 0, 0.04, 1.77, 2.74, glow)
  // Small amber lights and shelves.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const a = 0.22 + 0.21 * i
      const x = s * 1.85 * sin(a),
        y = -0.985 - 1.81 * cos(a)
      oval(c, x, y, 0.089, 0.089, "#ffcd7477")
      oval(c, x, y, 0.048, 0.048, "#ffffcb")
    }
    for (let i = 0; i < 3; i++) {
      const height = 0.27 + ((0.17 * i) % 0.29)
      box(c, s * 1.33 + i * 0.147 - 0.2, -1.1 - height, 0.131, height, 0.012, ["#34697d", "#955348", "#f7ba60"][i])
      box(c, s * 1.33 + i * 0.147 - 0.2, -1.05 - height, 0.131, 0.025, 0, "#ffe7bb")
    }
    box(c, s * 1.33 - 0.31, -1.1, 0.62, 0.09, 0.017, "#694338")
    box(c, s * 1.33 - 0.31, -1.1, 0.62, 0.036, 0.01, "#dd986b")
  }
  box(c, -0.94, -1.57, 1.85, 1.8, 0.25, "#623d36")
  box(c, -0.85, -1.51, 1.67, 1.64, 0.2, "#935543")
}

function laptop(c, open) {
  c.save()
  c.translate(-0.33, 0.095)
  oval(c, 0, 0.08, 1.01, 0.083, "#472a245c")
  box(c, -0.89, -0.025, 1.78, 0.093, 0.042, "#374c60")
  box(c, -0.9, -0.052, 1.8, 0.076, 0.036, "#abc2cc")
  c.scale(1, 0.06 + open * 0.94)
  poly(c, "#3d566e", -0.81, 0, -0.91, -0.95, 0.91, -0.95, 0.81, 0)
  poly(c, "#66859a", -0.8, -0.045, -0.88, -0.923, 0.88, -0.923, 0.8, -0.045)
  poly(c, "#7899ac", -0.88, -0.923, 0.88, -0.923, -0.8, -0.045)
  if (open > 0.2) {
    oval(c, 0, -0.46, 0.105, 0.072, "#e2faff")
    for (let i = -1.5; i <= 1.5; i++) oval(c, i * 0.077, -0.625 + i * i * 0.03, 0.032, 0.043, "#e2faff")
  }
  c.restore()
}

function book(c, read, t) {
  c.save()
  c.translate(-0.2, -0.15)
  c.scale(read, read)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    poly(c, "#fff6d6", 0, -0.7, 0.19, -0.84, 0.74, -0.9, 0.79, -0.75, 0.72, -0.21, 0, 0)
    poly(c, "#16676b", 0, -0.61, 0.82, -0.84, 0.73, -0.16, 0, 0)
    poly(c, "#269593", 0.08, -0.6, 0.78, -0.797, 0.69, -0.194, 0.073, -0.055)
    poly(c, "#ffcf74", 0.13, -0.49, 0.73, -0.66, 0.725, -0.63, 0.13, -0.46)
    c.restore()
  }
  const turn = smooth(t, 18, 18.75) * PI
  poly(c, "#fff9e5", 0, -0.7, 0.69 * cos(turn), -0.87 - 0.28 * sin(turn), 0.6 * cos(turn), -0.81, 0, -0.68)
  box(c, 0.37, -0.88, 0.062, 0.21, 0, "#ee7744")
  c.restore()
}

function coffee(c, x, y, tilt, t) {
  c.save()
  c.translate(x, y)
  c.rotate(tilt * 0.41)
  c.strokeStyle = "#a63f24"
  c.lineWidth = 0.074
  c.beginPath()
  c.ellipse(0.233, 0.198, 0.133, 0.115, 0, 0, 2 * PI)
  c.stroke()
  box(c, -0.24, 0, 0.48, 0.422, 0.075, "#bd4928")
  box(c, -0.24, 0, 0.388, 0.393, 0.067, "#f07d41")
  oval(c, 0, 0.004, 0.24, 0.064, "#fff1ce")
  oval(c, 0, 0.012, 0.204, 0.044, "#652f20")
  if (tilt < 0.9) {
    c.lineWidth = 0.023
    c.strokeStyle = "rgba(255,255,255," + 0.82 * (1 - tilt) + ")"
    for (const i of [-1, 1]) {
      const x = i * 0.072,
        s = 0.077 * sin(t * 3 + i)
      c.beginPath()
      c.moveTo(x, -0.094)
      c.bezierCurveTo(x - s, -0.23, x + s * 2, -0.235, x, -0.43)
      c.stroke()
    }
  }
  c.restore()
}

export function work(c, unit, elapsed) {
  const t = elapsed % 32
  const during = (start, end, ramp) => smooth(t, start, start + ramp) - smooth(t, end - ramp, end)
  const sip = during(7.5, 11.9, 1.2)
  const reach = during(6.7, 12.7, 1)
  const read = during(13, 22, 1)
  const think = during(22.6, 29.5, 1.04)
  const closed = during(12, 23, 1)
  const typing = (1 - reach) * (1 - closed) * (1 - think)
  const pose = {
    sip,
    read,
    think,
    reach,
    tap: 0.069 * sin(t * 14) * typing,
    turn: 0.037 * sin(t * 2) + 0.12 * read * sin(t * 1.84) + 0.23 * think + 0.15 * sip,
    tilt: 0.12 + 0.062 * read - 0.27 * sip - 0.34 * think + 0.023 * sin(t * 3) + 0.019 * typing * sin(t * 6),
  }
  const { mouth } = bear(c, unit, { angle: 1.4, seated: pose, breath: 0.018 * sin(t * 2) })
  table(c)
  // The raised lid occludes the cup and its steam on the way up and down.
  coffee(c, mix(0.997, mouth[0] + 0.098, sip), mix(-0.39, mouth[1] + 0.025, sip), sip, t)
  laptop(c, 1 - closed)
  if (read) book(c, read, t)
  if (think) {
    c.save()
    c.globalAlpha = think
    c.translate(0.98, -2.31 + 0.038 * sin(t * 3))
    oval(c, -0.24, 0.34, 0.05, 0.05, "#fff")
    oval(c, -0.16, 0.22, 0.08, 0.08, "#fff")
    oval(c, 0.045, -0.035, 0.432, 0.28, "#fff")
    for (let i = 0; i < 3; i++) oval(c, i * 0.16 - 0.112, -0.03 + 0.042 * sin(t * 5 - i), 0.046, 0.046, "#327884")
    c.restore()
  }
  return sip ? "커피 마시는 중" : read ? "독서 중" : think ? "생각 중" : "노트북 작업 중"
}

function table(c) {
  box(c, -1.83, 0.04, 3.66, 0.32, 0.034, "#97583f")
  box(c, -1.93, -0.052, 3.86, 0.235, 0.038, "#713f32")
  poly(c, "#e7a66c", -1.78, -0.12, 1.78, -0.12, 1.94, 0.072, -1.94, 0.072)
  box(c, -1.93, 0.066, 3.86, 0.082, 0.02, "#bf7048")
}

// Toasted bread with a cut face showing the lettuce and marbled salmon.
function sandwich(c, x, y, size, bite = 0) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  if (bite) {
    c.beginPath()
    c.rect(-0.65, -0.4, 1.3, 0.7)
    c.moveTo(0.21 * bite, -0.32)
    c.ellipse(0, -0.32, 0.21 * bite, 0.18 * bite, 0, 0, 2 * PI)
    c.clip("evenodd")
  }
  box(c, -0.53, 0.095, 1.06, 0.115, 0.054, "#ad5721")
  box(c, -0.51, 0.078, 1.02, 0.092, 0.046, "#ffd98e")
  box(c, -0.55, -0.06, 1.1, 0.15, 0.046, "#d64a2f")
  for (let i = 0; i < 5; i++) {
    const dx = -0.544 + 0.21 * i
    box(c, dx, -0.065, 0.24, 0.126, 0.038, "#ff805a")
    poly(c, "#ffe0b9", dx + 0.035, 0.061, dx + 0.11, -0.062, dx + 0.16, -0.062, dx + 0.064, 0.061)
  }
  for (let i = 0; i < 8; i++)
    oval(c, i * 0.139 - 0.485, -0.072, 0.104, 0.055 + 0.022 * cos(i * 3), i % 2 ? "#6fac3e" : "#99ca53")
  box(c, -0.534, -0.244, 1.068, 0.14, 0.06, "#c06b2c")
  box(c, -0.526, -0.284, 1.052, 0.132, 0.064, "#ffb64f")
  oval(c, 0, -0.266, 0.48, 0.062, "#ffcf78")
  for (let i = 0; i < 7; i++) oval(c, i * 0.122 - 0.36, -0.262 + 0.029 * sin(i * 2), 0.023, 0.011, "#fff9c8")
  c.restore()
}

export function lunch(c, unit, elapsed) {
  const t = elapsed % 8
  const lift = smooth(t, 0.9, 2.2) - smooth(t, 3.04, 4.1)
  const bite = smooth(t, 2.4, 2.92) - smooth(t, 6.6, 7.2)
  const chew = smooth(t, 2.47, 2.83) - smooth(t, 5.46, 6)
  const size = 1 - 0.27 * bite
  const pose = {
    tilt: 0.21 - 0.12 * lift + 0.045 * chew * sin(t * 12),
    turn: 0.042 * sin(t * 2),
    hold: { height: 0.73 + 0.54 * lift, width: 0.52 * size },
  }
  const { mouth } = bear(c, unit, { angle: PI / 2, seated: pose, breath: 0.015 * sin(3 * t) })
  table(c)
  oval(c, -0.19, 0.025, 0.875, 0.103, "#884831")
  oval(c, -0.19, -0.012, 0.87, 0.112, "#83bcca")
  oval(c, -0.19, -0.046, 0.87, 0.112, "#f7ffff")
  sandwich(c, -0.57, -0.17, 0.62)
  coffee(c, 1.24, -0.435, 0, t)
  sandwich(c, lift * mouth[0], mix(-0.52, mouth[1] + 0.187, lift), size, bite)
  if (chew) {
    for (let i = 0; i < 3; i++) {
      const fall = smooth(t, 2.65 + i * 0.12, 3.14 + i * 0.12)
      oval(c, 0.17 + 0.117 * i, -1.03 + 0.985 * fall * fall, 0.034 * chew, 0.021 * chew, "#e9a555")
    }
  }
}
