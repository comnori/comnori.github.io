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
}

function controller(c, t, roll) {
  c.save()
  c.translate(-0.062, -0.61)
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

// A small arcade scene above the controller shows what the bear is playing.
function arcade(c, t) {
  c.save()
  c.translate(1.58, -2.06 + 0.04 * sin(t * 3))
  const phase = t % 2
  const leap = sin(PI * smooth(phase, 0.5, 1.56))
  const hit = smooth(phase, 0.9, 1.08)
  poly(c, "#efffff", -0.42, 0.22, -0.565, 0.488, -0.12, 0.24)
  box(c, -0.66, -0.39, 1.32, 0.78, 0.15, "#efffff")
  box(c, -0.61, -0.34, 1.22, 0.68, 0.104, "#193250")
  box(c, -0.52, 0.237, 1.04, 0.032, 0.015, "#81d6ed")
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

export function gaming(c, scale, t, night) {
  const tap = 0.042 * sin(9 * t)
  const roll = 0.1 * sin(t * 3)
  c.translate(0, -0.13)
  oval(c, 0, 0.23, 1.34, 0.202, night ? "#1935517a" : "#77adc365")
  const { anchor } = bear(c, scale, {
    angle: PI / 2 - 0.05,
    breath: 0.019 * sin(t * 3),
    seated: { gaming: true, turn: 0.084 * sin(t * 3), tilt: 0.132 + 0.04 * cos(t * 3), tap: tap + 0.68 * roll },
  })
  headphones(c, anchor)
  for (const side of [-1, 1]) {
    const x = side * 0.71 - 0.055
    oval(c, x, 0.093, 0.126, 0.095, "#526578")
    for (let i = -1; i <= 1; i++) oval(c, x + i * 0.109, -0.033 - 0.04 * (1 - i * i), 0.044, 0.051, "#526578")
  }
  controller(c, t, roll)
  arcade(c, t)
}
