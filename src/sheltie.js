import { bear } from "./bear"
import { oval, poly } from "./drawing"

const { sin, cos, PI } = Math
const sable = "#cd7634",
  cream = "#fff8e8",
  dark = "#392c30"

// Bend the front elbow backwards and the rear knee forwards. The foot
// travels at ground speed in stance, then lifts on the return stroke.
function leg(c, phase, front, far, bounce) {
  const shoulder = (front ? -0.34 : 0.36) + (far ? 0.064 : 0)
  const y = -0.622 - bounce
  const foot = shoulder - 0.349 * cos(phase)
  const ground = (far ? -0.116 : -0.041) - 0.24 * Math.max(0, -sin(phase))
  const dx = foot - shoulder,
    dy = ground - y
  const bend = (front ? 1 : -1) * Math.sqrt(Math.max(0, 0.38 ** 2 / (dx * dx + dy * dy) - 0.25))
  const knee = (shoulder + foot) / 2 + dy * bend
  const height = (y + ground) / 2 - dx * bend
  const sock = far ? "#c1c7ce" : cream
  poly(
    c,
    far ? "#683e33" : "#ad5828",
    shoulder - 0.143,
    y,
    shoulder + 0.141,
    y,
    knee + 0.062,
    height,
    knee - 0.066,
    height,
  )
  poly(c, sock, knee - 0.066, height - 0.044, knee + 0.061, height - 0.04, foot + 0.047, ground, foot - 0.057, ground)
  oval(c, foot - 0.033, ground, 0.092, 0.054, sock)
}

function sheltie(c, phase) {
  const bounce = 0.064 * sin(phase * 2)
  leg(c, phase + PI, true, true, bounce)
  leg(c, phase, false, true, bounce)
  c.save()
  c.translate(0.423, -0.702 - bounce)
  c.rotate(0.19 * sin(phase + 0.9))
  poly(
    c,
    "#6c3f30",
    0,
    -0.073,
    0.36,
    0.016,
    0.67,
    -0.071,
    0.886,
    -0.268,
    0.812,
    0.076,
    0.67,
    0.21,
    0.69,
    0.276,
    0.36,
    0.296,
    0.39,
    0.351,
    0.078,
    0.21,
  )
  poly(c, sable, 0.04, -0.086, 0.379, -0.009, 0.662, -0.086, 0.469, 0.138, 0.286, 0.177)
  poly(c, cream, 0.571, 0.028, 0.69, -0.04, 0.886, -0.268, 0.812, 0.076, 0.693, 0.185, 0.549, 0.211, 0.644, 0.12)
  c.restore()

  c.save()
  c.translate(0, -bounce)
  poly(
    c,
    "#a5562c",
    -0.49,
    -0.951,
    0.361,
    -0.873,
    0.544,
    -0.736,
    0.504,
    -0.477,
    0.32,
    -0.399,
    0.29,
    -0.46,
    0.14,
    -0.4,
    -0.15,
    -0.345,
    -0.47,
    -0.399,
  )
  poly(c, sable, -0.435, -0.847, 0.29, -0.849, 0.515, -0.729, 0.169, -0.495, -0.268, -0.409)
  poly(
    c,
    dark,
    -0.397,
    -0.939,
    0.37,
    -0.889,
    0.517,
    -0.764,
    0.249,
    -0.78,
    0.313,
    -0.719,
    0.088,
    -0.747,
    0.149,
    -0.674,
    -0.226,
    -0.738,
  )
  poly(c, "#f0ad58", -0.08, -0.634, 0.2, -0.484, -0.184, -0.381)
  c.restore()
  leg(c, phase, true, false, bounce)
  leg(c, phase + PI, false, false, bounce)

  c.translate(0, -bounce)
  // White ruff, dark saddle and a long tapered muzzle.
  poly(
    c,
    "#d6dbe0",
    -0.577,
    -1.147,
    -0.245,
    -1.061,
    -0.034,
    -0.774,
    -0.126,
    -0.782,
    -0.021,
    -0.531,
    -0.135,
    -0.56,
    -0.192,
    -0.313,
    -0.354,
    -0.408,
    -0.42,
    -0.269,
    -0.627,
    -0.478,
    -0.716,
    -0.81,
  )
  poly(
    c,
    cream,
    -0.573,
    -1.112,
    -0.33,
    -1.094,
    -0.152,
    -0.734,
    -0.24,
    -0.777,
    -0.172,
    -0.52,
    -0.326,
    -0.561,
    -0.415,
    -0.345,
    -0.644,
    -0.521,
    -0.727,
    -0.76,
  )
  poly(c, "#148a91", -0.686, -0.925, -0.229, -1.06, -0.203, -0.956, -0.648, -0.798)
  oval(c, -0.58, -0.794, 0.054, 0.069, "#fdba3d")
  c.translate(-0.529, -1.027)
  c.rotate(0.042 * cos(phase))
  poly(c, dark, -0.228, -0.154, -0.293, -0.447, -0.21, -0.429, -0.05, -0.246)
  poly(
    c,
    "#9c512b",
    -0.13,
    -0.303,
    0.171,
    -0.273,
    0.323,
    0.009,
    0.249,
    -0.027,
    0.289,
    0.093,
    0.051,
    0.206,
    -0.246,
    0.183,
    -0.363,
    -0.034,
  )
  poly(c, "#eea44f", -0.361, -0.038, -0.154, -0.283, 0.103, -0.213, 0.091, 0.044, -0.118, 0.161)
  poly(
    c,
    cream,
    -0.107,
    -0.286,
    -0.034,
    -0.28,
    -0.232,
    -0.01,
    -0.057,
    0.121,
    -0.257,
    0.235,
    -0.492,
    0.095,
    -0.507,
    0.015,
    -0.326,
    -0.034,
  )
  poly(c, dark, -0.43, 0.101, -0.197, 0.108, -0.313, 0.219)
  oval(c, -0.351, 0.201 + 0.025 * sin(phase), 0.045, 0.076, "#ef706a")
  poly(c, "#242533", -0.55, 0.013, -0.43, -0.014, -0.426, 0.073, -0.488, 0.109, -0.546, 0.068)
  oval(c, -0.162, -0.048, 0.046, 0.051, "#241c26")
  oval(c, -0.178, -0.063, 0.015, 0.015, "white")
  poly(c, dark, 0.005, -0.174, 0.055, -0.411, 0.162, -0.468, 0.19, -0.413, 0.182, -0.145)
  poly(c, "#c6794d", 0.044, -0.193, 0.127, -0.365, 0.147, -0.156)
  poly(c, "#5a3530", 0.162, -0.468, 0.233, -0.295 + 0.041 * sin(phase), 0.111, -0.37)
}

export function runTogether(c, unit, t, night) {
  // Track the pair while footprints and kicked-up snow pass underneath.
  const phase = 2 * PI * t * 1.29
  const lead = sin(t * 1.72)
  const shade = night ? "#19365272" : "#73abca65"
  c.translate(0.145 * cos(t * 1.12), -0.017)
  for (let i = 0; i < 14; i++) {
    const x = ((i * 0.777 + 2.39 * t) % 5.4) - 2.7
    const y = i % 2 ? 0.03 : 0.256
    c.save()
    c.globalAlpha = Math.max(0, 1 - (x / 2.7) ** 4)
    oval(c, x, y, 0.096, 0.026, shade)
    const spray = (t * 2.58 + i * 0.28) % 1
    oval(c, x + 0.1, y - 0.63 * spray * (1 - spray), 0.035, 0.028, "#fff")
    c.restore()
  }
  oval(c, 0.676, 0.035, 1.41, 0.17, shade)
  c.save()
  c.translate(0.756, -0.08 + 0.065 * sin(phase * 2))
  c.scale(0.94, 0.94)
  bear(c, unit * 0.94, {
    angle: 0.485,
    phase,
    stride: 1.24,
    bow: 0.09 + 0.075 * sin(phase * 2),
    breath: 0.025 * cos(phase * 2),
  })
  c.restore()
  c.translate(-1.076 + 0.137 * lead, 0.235)
  oval(c, 0, 0, 0.919, 0.115, shade)
  c.scale(0.896, 0.896)
  sheltie(c, 2 * PI * t * 1.88)
}
