import { createSurface } from "./drawing"

// Orthographic low-poly model. Each ring is [axis position, centre, radius, half width].
// A small depth buffer lets intersecting joints articulate without requiring WebGL.
let canvas, ctx, pixels, depth
const tau = Math.PI * 2
const { cos, sin } = Math
function triangle(a, b, c, color, screen, isHead) {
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
  let [r, g, blue] = color || [142 + 119 * light, 164 + 87 * light, 182 + 49 * light]
  if (screen && !color) {
    // Light from the monitor to the left and below the muzzle, per visible facet.
    const incidence = Math.max(0, (0.61 - 0.76 * nx + 0.22 * ny) / Math.hypot(nx, ny, 1))
    const amount = (0.06 + 0.62 * incidence) * (isHead ? 1 : 0.39)
    const base = 0.96 - amount * 0.84
    r = r * base + screen[0] * amount
    g = g * base + screen[1] * amount
    blue = blue * base + screen[2] * amount
  }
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
export function bear(
  c,
  scale,
  { angle, stride = 0, phase = 0, breath = 0, asleep = false, bow = 0, swipe = 0, reach = 0, swim = 0, seated },
  surface = createSurface,
) {
  const unit = Math.min(200, Math.ceil(scale * 1.55))
  const n = unit * 5
  if (!canvas || n !== canvas.width) {
    canvas = surface(n, n)
    ctx = canvas.getContext("2d")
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
    const isHead = transform === head
    let prev
    for (const [a, b, r, width, offset = z] of rings) {
      const row = Array.from({ length: sides }, (_, i) => {
        const theta = (tau * i) / sides
        const s = b + cos(theta) * r,
          t = offset + sin(theta) * width
        return vertical ? transform(s, a, t) : transform(a, s, t)
      })
      if (prev)
        for (let i = 0; i < sides; i++) {
          const j = (i + 1) % sides
          triangle(prev[i], row[i], row[j], color, seated?.screen, isHead)
          triangle(prev[i], row[j], prev[j], color, seated?.screen, isHead)
        }
      prev = row
    }
  }
  const bend = asleep ? 0.75 : bow * 0.35
  let pawCenters
  if (seated) {
    pawCenters = seatedBody(mesh, seated, breath)
  } else {
    const torso = (x, y, z) =>
      project(x, y + breath - bend * (asleep ? 1 : (x + 1.3) / 2.6) + swim * (0.19 * x - 0.12), z)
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
        const step = asleep
          ? front
            ? 0.58
            : 0.3
          : stride * 0.31 * cos(a) +
            (front && side === -1 ? reach * 0.47 : 0) +
            swim * (front ? 0.75 + 0.53 * cos(a) : -0.7)
        const lift = asleep
          ? 0
          : stride * 0.19 * Math.max(0, -sin(a)) + paw * 0.54 + swim * (front ? 1.04 + 0.36 * sin(a) : 0.56)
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
  }
  // Head, eyes, ears and frames share a single pivot for every pose.
  const tilt = seated ? seated.tilt + breath : asleep ? 0.32 : bow * 0.95 - 0.03 + breath - swim * 0.14
  const turn = seated ? seated.turn : dir * 0.25
  function head(x, y, z) {
    if (seated) {
      x *= 1.4
      y *= 1.4
      z *= 1.4
    }
    const f = x * cos(tilt) + y * sin(tilt)
    return project(
      (seated ? 0.19 : 1) + f * cos(turn) - z * sin(turn),
      (seated ? 1.93 : 1.69 - bend + swim * 0.21 - (asleep ? 0.39 : bow * 0.45)) +
        breath +
        y * cos(tilt) -
        x * sin(tilt),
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
  const local = ([u, v]) => [u / unit - 2.5, v / unit - 3]
  const anchor = (x, y, z) => local(head(x, y, z))
  const paws = pawCenters?.map(center => local(project(...center)))
  if (seated && seated.glasses !== false) glasses(c, anchor)
  return { anchor, paws, paw: seated?.point && paws[0], mouth: anchor(1, -0.22, 0), nose: anchor(1.025, 0, 0) }
}

// The last rings on each arm follow the prop held by that paw.
function seatedBody(mesh, pose, breath) {
  mesh(
    [
      [-0.18, 0, 0, 0],
      [-0.1, 0, 0.66, 0.73],
      [0.53, 0, 0.7, 0.78],
      [1.06, 0, 0.63, 0.75],
      [1.35 + breath, 0.03, 0.54, 0.62],
      [1.86 + breath, 0.12, 0.43, 0.46],
      [2, 0.13, 0, 0],
    ],
    0,
    true,
  )
  const centers = []
  const { read = 0, reach = 0, hold } = pose
  for (const side of [-1, 1]) {
    const sip = side === 1 ? (pose.sip ?? 0) : 0
    const chin = side === -1 ? (pose.think ?? 0) : 0
    const point = side === -1 && pose.point
    const tap = (pose.tap ?? 0) * side
    const lift = point
      ? point.lift
      : tap + (hold ? hold.height + sip * 0.75 : 0.44 + read * 0.44 + sip * 1.06 + chin * 1.01)
    // Keep the paw on the handle as it travels from the desk to the muzzle.
    const lateral = point
      ? -point.out
      : hold
        ? side * hold.width - sip * 0.71
        : side === 1
          ? 0.71 + read * 0.11 + reach * 0.78 - sip * 0.93
          : -0.58 - read * 0.24 + chin * 0.52
    const extension = 1.02 + chin * 0.15
    centers.push([extension + (point ? 0.15 : 0.08), lift, lateral])
    mesh([
      [-0.31, 1.13, 0, 0, side * 0.53],
      [0.04, 1.09, 0.34, 0.31, side * 0.67],
      [0.4, 0.7 + 0.28 * (sip + chin), 0.29, 0.25, side * 0.78],
      [0.61, 0.53 + 0.48 * (lift - 0.4), 0.235, 0.21, (side * 0.82 + lateral) * 0.5],
      [extension - 0.13, lift, 0.21, 0.19, lateral],
      [extension + 0.08, lift, 0.217, 0.205, lateral],
      [extension + 0.24, lift - 0.02, 0.145, 0.166, lateral],
      [extension + 0.31, lift - 0.02, 0, 0, lateral],
    ])
  }
  return centers
}

function glasses(c, anchor) {
  c.save()
  c.lineJoin = "round"
  c.lineCap = "round"
  c.strokeStyle = "#233044"
  c.lineWidth = 0.04
  c.beginPath()
  c.moveTo(...anchor(0.76, 0.07, 0.46))
  c.lineTo(...anchor(0.27, 0.09, 0.437))
  c.moveTo(...anchor(0.76, 0.055, -0.14))
  c.quadraticCurveTo(...anchor(0.83, 0.125, 0), ...anchor(0.76, 0.055, 0.14))
  c.stroke()
  for (const side of [-1, 1]) {
    c.beginPath()
    for (let i = 0; i < 26; i++) {
      const a = (tau * i) / 26
      c.lineTo(...anchor(0.75 - 0.045 * cos(a), 0.052 + 0.146 * sin(a), side * (0.306 + 0.173 * cos(a))))
    }
    c.closePath()
    c.fillStyle = "#7cc5df25"
    c.fill()
    c.stroke()
    c.fillStyle = "#ffffffcc"
    const [x, y] = anchor(0.73, 0.127, side * 0.314 + 0.07)
    c.beginPath()
    c.ellipse(x, y, 0.054, 0.018, -0.62, 0, tau)
    c.fill()
  }
  c.restore()
}
