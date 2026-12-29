// Orthographic low-poly model. Each ring is [axis position, centre, radius, half width].
// A small depth buffer lets intersecting joints articulate without requiring WebGL.
const canvas = document.createElement("canvas")
const ctx = canvas.getContext("2d")
let pixels, depth
const tau = Math.PI * 2
const { cos, sin } = Math
function triangle(a, b, c, color) {
  const n = canvas.width
  let [x, y, z] = a
  const dx = b[0] - x,
    dy = b[1] - y,
    dz = b[2] - z
  const ex = c[0] - x,
    ey = c[1] - y,
    ez = c[2] - z
  const det = dx * ey - dy * ex
  if (Math.abs(det) < 0.001) return
  const nx = (dy * ez - dz * ey) / det,
    ny = (dz * ex - dx * ez) / det
  const light = Math.max(0, Math.min(1, 0.57 + (0.08 - 0.55 * nx - 0.68 * ny) / Math.hypot(nx, ny, 1)))
  const [r, g, blue] = color || [142 + 119 * light, 164 + 87 * light, 182 + 49 * light]
  const left = Math.max(0, Math.ceil(Math.min(x, b[0], c[0]))),
    right = Math.min(n - 1, Math.max(x, b[0], c[0]))
  const top = Math.max(0, Math.ceil(Math.min(y, b[1], c[1]))),
    bottom = Math.min(n - 1, Math.max(y, b[1], c[1]))
  const data = pixels.data
  for (let j = top; j <= bottom; j++)
    for (let i = left; i <= right; i++) {
      const u = ((i - x) * ey - (j - y) * ex) / det,
        v = ((j - y) * dx - (i - x) * dy) / det
      if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
      const k = j * n + i,
        d = z + u * dz + v * ez
      if (depth[k] >= d) continue
      depth[k] = d
      data[4 * k] = r
      data[4 * k + 1] = g
      data[4 * k + 2] = blue
      data[4 * k + 3] = 255
    }
}
export function bear(c, scale, { angle, stride, phase, breath, asleep, bow, swipe, reach }) {
  const unit = Math.min(200, Math.ceil(scale * 1.55))
  const n = unit * 5
  if (n !== canvas.width) {
    canvas.width = canvas.height = n
    pixels = ctx.createImageData(n, n)
    depth = new Float32Array(n * n)
  }
  pixels.data.fill(0)
  depth.fill(-Infinity)
  const dir = cos(angle),
    toward = sin(angle)
  function project(x, y, z) {
    const d = x * toward + z * dir
    return [unit * (2.5 - x * dir + z * toward), unit * (3 - y + 0.18 * d), unit * (d + 0.18 * y)]
  }
  function mesh(rings, z = 0, vertical = false, color = null, transform = project, sides = 9) {
    let prev
    for (const [a, b, r, width] of rings) {
      const row = Array.from({ length: sides }, (_, i) => {
        const theta = (tau * i) / sides
        const s = b + cos(theta) * r,
          t = z + sin(theta) * width
        return vertical ? transform(s, a, t) : transform(a, s, t)
      })
      if (prev)
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides
          triangle(prev[i], row[i], row[j], color)
          triangle(prev[i], row[j], prev[j], color)
        }
      prev = row
    }
  }
  const bend = asleep ? 0.75 : bow * 0.35
  const torso = (x, y, z) => project(x, y + breath - bend * (asleep ? 1 : (x + 1.3) / 2.6), z)
  mesh(
    [
      [-1.36, 1.34, 0, 0],
      [-1.24, 1.34, 0.47, 0.38],
      [-0.94, 1.39, 0.64, 0.55],
      [-0.53, 1.36, 0.65, 0.58],
      [0.06, 1.39, 0.6, 0.54],
      [0.57, 1.48, 0.69, 0.57],
      [0.86, 1.49, 0.61, 0.51],
      [1.23, 1.54, 0.41, 0.42],
      [1.46, 1.53, 0, 0],
    ],
    0,
    false,
    null,
    torso,
    10,
  )
  for (const side of [-1, 1])
    for (const front of [false, true]) {
      const a = phase + (front ? 0 : Math.PI) + (side === 1 ? 0 : Math.PI)
      const paw = front && side === -1 ? swipe : 0
      const hip = front ? 0.68 : -0.92
      const step = asleep ? (front ? 0.58 : 0.3) : stride * 0.31 * cos(a) + (front && side === -1 ? reach * 0.47 : 0)
      const lift = asleep ? 0 : stride * 0.19 * Math.max(0, -sin(a)) + paw * 0.54
      const foot = hip + step + (front ? 0.04 : -0.07)
      const joint = hip + step * 0.48 + (front ? -0.065 : -0.15)
      const drop = asleep ? 0.72 : front ? bow * 0.29 : 0
      mesh(
        [
          [1.85 - drop, hip, 0, 0],
          [1.53 - drop, hip, 0.37, 0.2],
          [1.08 - drop * 0.8, hip, 0.34, 0.226],
          [0.64 - drop * 0.49 + lift * 0.77, joint, 0.24, 0.19],
          [0.25 + lift, foot, 0.19, 0.162],
          [0.175 + lift, foot + 0.09, 0.262, 0.19],
          [0.075 + lift, foot + 0.115, 0.286, 0.2],
          [lift, foot + 0.12, 0.26, 0.185],
          [lift, foot + 0.12, 0, 0],
        ],
        side * 0.332,
        true,
        null,
        (x, y, z) => project(x, y, z * (1 - 0.27 * Math.max(0, y - 1))),
      )
    }
  // The neck pivots down to the fishing hole. Turn the muzzle slightly toward the viewer.
  const tilt = asleep ? 0.32 : bow * 0.95 - 0.03 + breath
  const turn = dir * 0.25
  function head(x, y, z) {
    const f = x * cos(tilt) + y * sin(tilt)
    return project(
      1 + f * cos(turn) - z * sin(turn),
      1.69 - bend + breath + y * cos(tilt) - x * sin(tilt) - (asleep ? 0.39 : bow * 0.45),
      z * cos(turn) + f * sin(turn),
    )
  }
  const black = [26, 35, 44]
  mesh(
    [
      [-0.09, 0, 0, 0],
      [0.14, 0.015, 0.35, 0.39],
      [0.42, 0, 0.415, 0.438],
      [0.625, -0.04, 0.32, 0.355],
      [0.77, -0.105, 0.207, 0.25],
      [1, -0.135, 0.137, 0.158],
      [1.03, -0.14, 0, 0],
    ],
    0,
    false,
    null,
    head,
    10,
  )
  for (const side of [-1, 1]) {
    mesh(
      [
        [0.17, 0.22, 0, 0],
        [0.245, 0.278, 0.111, 0.102],
        [0.34, 0.262, 0.124, 0.117],
        [0.407, 0.27, 0.083, 0.086],
        [0.433, 0.273, 0, 0],
      ],
      side * 0.315,
      false,
      null,
      head,
      7,
    )
    const r = asleep ? 0.009 : 0.035
    mesh(
      [
        [0.608, 0.04, 0, 0],
        [0.661, 0.04, r, 0.04],
        [0.689, 0.04, r * 0.73, 0.033],
        [0.708, 0.04, 0, 0],
      ],
      side * 0.304,
      false,
      black,
      head,
      6,
    )
  }
  mesh(
    [
      [0.935, -0.094, 0, 0],
      [0.987, -0.092, 0.104, 0.147],
      [1.06, -0.095, 0.081, 0.113],
      [1.085, -0.098, 0, 0],
    ],
    0,
    false,
    black,
    head,
    7,
  )
  mesh(
    [
      [0.859, -0.218, 0, 0],
      [0.969, -0.211, 0.01, 0.151],
      [1.017, -0.214, 0, 0],
    ],
    0,
    false,
    black,
    head,
  )
  ctx.putImageData(pixels, 0, 0)
  c.drawImage(canvas, -2.5, -3, 5, 5)
  const mouth = head(1, -0.22, 0)
  return [mouth[0] / unit - 2.5, mouth[1] / unit - 3]
}
