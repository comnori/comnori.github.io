// Paint the static layers once per resize or change of light.
export function landscape(c, w, h, night, mobile, swimming, returning, introBottom) {
  let seed = 783
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const horizon = h * (mobile ? 0.61 : 0.59)
  const sunset = returning && !night
  const radius = Math.min(w * 0.065, h * 0.071)
  const sunX = w * (mobile ? 0.85 : sunset ? 0.625 : 0.76)
  const sunY = mobile ? Math.max(h * 0.46, introBottom + radius + 5) : h * (sunset ? 0.47 : 0.25)
  function gradient(top, bottom, colors) {
    const g = c.createLinearGradient(0, top, 0, bottom)
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
    c.fillStyle = g
    c.fillRect(0, top, w, bottom - top)
  }
  function poly(fill, ...p) {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.closePath()
    c.fill()
  }
  function circle(x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  gradient(
    0,
    horizon + 1,
    night
      ? ["#0b1b33", "#173b62", "#498bac"]
      : sunset
        ? ["#9bb4df", "#ffd0bb", "#ffb27e"]
        : ["#88c8e5", "#c2e6ee", "#fff4d6"],
  )
  const glow = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, radius * 5)
  glow.addColorStop(0, night ? "#affaff4a" : "#fff5cded")
  glow.addColorStop(1, "#fffbdc00")
  c.fillStyle = glow
  c.fillRect(0, 0, w, horizon)
  if (night) {
    for (let i = 0; i < 110; i++) circle(rand() * w, rand() * horizon, rand() * 1.4, "#fff9")
  }
  circle(sunX, sunY, radius, night ? "#ecffff" : "#fffce8")
  if (!night) {
    for (const [x, y, size] of [
      [0.07, 0.21, 0.09],
      [0.45, 0.155, 0.08],
      [0.61, 0.34, 0.057],
      [0.96, 0.31, 0.13],
      [0.24, 0.12, 0.04],
    ]) {
      c.save()
      c.translate(x * w, y * h)
      c.scale(size * w, size * w)
      poly(
        "#ffffff60",
        -0.8,
        0,
        -0.46,
        -0.04,
        -0.31,
        -0.14,
        -0.09,
        -0.16,
        0.05,
        -0.09,
        0.24,
        -0.09,
        0.34,
        -0.04,
        0.67,
        0,
      )
      poly("#ffffff54", -0.38, 0.04, 0.18, 0.032, 0.62, 0.05)
      c.restore()
    }
    for (const [x, y, s] of [
      [0.596, 0.216, 12],
      [0.626, 0.195, 8],
      [0.646, 0.237, 6],
    ]) {
      if (mobile) continue
      c.save()
      c.translate(x * w, y * h)
      c.scale(s, s)
      poly("#456879", -1, -0.36, -0.35, -0.27, 0, 0, 0.45, -0.48, 1, -0.6, 0.51, -0.33, 0, 0.26, -0.42, -0.12)
      c.restore()
    }
  }
  const snow = night ? "#86abc8" : "#fffefa",
    ice = night ? "#5582a5" : "#d6edf4",
    shade = night ? "#315576" : "#9dcddd"
  function peak(x, y, rise, width) {
    c.save()
    c.translate(x, y)
    c.scale(width, rise)
    poly(ice, -1, 0, -0.48, -0.47, -0.32, -0.55, 0, -1, 0.23, -0.77, 0.32, -0.71, 0.59, -0.3, 1, 0)
    poly(snow, -1, 0, -0.48, -0.47, -0.32, -0.55, 0, -1, -0.25, -0.24, -0.1, 0)
    poly(shade, 0, -1, 0.32, -0.71, 0.21, -0.68, 0.57, 0, 0.05, 0)
    poly(snow, 0, -1, 0.23, -0.77, 0.32, -0.71, 0.46, -0.48, 0.24, -0.62, 0.19, -0.56)
    poly(ice, -0.48, -0.47, -0.32, -0.55, -0.61, -0.06)
    poly(shade, -1, 0, -0.61, -0.06, -0.32, -0.55, -0.49, 0)
    c.restore()
  }
  c.globalAlpha = 0.57
  for (let i = 0; i < 18; i++) peak((i * w) / 17, horizon, h * (0.02 + rand() * 0.06), w * 0.105)
  c.globalAlpha = 1
  for (const [x, r, b] of [
    [0.12, 0.045, 0.12],
    [0.025, 0.108, 0.12],
    [0.45, 0.068, 0.1],
    [0.53, 0.126, 0.125],
    [0.9, 0.14, 0.14],
    [0.987, 0.225, 0.16],
  ])
    peak(w * x, horizon, h * r, w * b)
  gradient(
    horizon,
    h,
    night ? ["#143754", "#377597"] : sunset ? ["#cc9ca0", "#5d85af", "#367897"] : ["#6abcca", "#228cae"],
  )
  for (let i = 0; i < 190; i++) {
    const x = rand() * w,
      y = horizon + rand() * h * 0.23,
      l = rand() * w * 0.09
    poly(i % 2 ? "#ffffff5a" : "#205c812b", x, y, x + l * 0.6, y - 1, x + l, y, x + l * 0.4, y + 2)
  }
  for (const [x, y, l] of [
    [0.09, 0.014, 0.26],
    [0.39, 0.028, 0.08],
    [0.56, 0.012, 0.1],
    [0.02, 0.082, 0.16],
    [0.28, 0.09, 0.18],
    [0.93, 0.04, 0.23],
    [0.48, 0.065, 0.065],
    [0.1, 0.165, 0.24],
  ]) {
    if (swimming && y > 0.055) continue
    c.save()
    c.translate(x * w, horizon + y * h)
    c.scale(l * w, l * w)
    poly(shade, -0.5, 0, 0.5, 0, 0.38, 0.036, -0.2, 0.06, -0.5, 0.04)
    poly(ice, -0.5, 0, -0.2, 0.01, -0.2, 0.06, -0.5, 0.04)
    poly(snow, -0.5, 0, -0.27, -0.035, 0.14, -0.053, 0.5, 0, 0.38, 0.014, -0.2, 0.02)
    c.restore()
  }
  c.save()
  c.scale(w, h)
  const floor = night ? "#5c84a6" : "#eef8fb"
  if (swimming) {
    poly(shade, 0, 0.863, 0.37, 0.89, 0.63, 0.837, 1, 0.85, 1, 1, 0, 1)
    poly(floor, 0, 0.877, 0.37, 0.902, 0.63, 0.852, 1, 0.861, 1, 1, 0, 1)
    poly(ice, 0, 0.877, 0.37, 0.902, 0.19, 1, 0, 1)
  } else {
    poly(shade, 0, 0.87, 0.32, 0.76, 0.34, 0.72, 0.57, 0.68, 0.87, 0.665, 1, 0.674, 1, 1, 0, 1)
    poly(floor, 0, 0.835, 0.35, 0.755, 0.33, 0.709, 0.54, 0.658, 0.87, 0.648, 1, 0.66, 1, 1, 0, 1)
    poly(snow, 0.33, 0.709, 0.54, 0.658, 0.87, 0.648, 0.7, 0.695, 0.35, 0.755)
    poly(ice, 0, 0.835, 0.35, 0.755, 0.23, 0.84, 0, 0.92)
    poly(snow, 0, 0.835, 0.35, 0.755, 0.19, 0.812)
    poly(ice, 1, 0.695, 0.91, 0.76, 1, 0.84)
    poly(snow, 1, 0.87, 0.67, 0.9, 0.49, 1, 1, 1)
    poly(ice, 0, 1, 0.32, 0.928, 0.6, 1)
    poly(floor, 0.18, 1, 0.32, 0.928, 0.43, 1)
    poly(ice, 0.45, 0.83, 0.67, 0.845, 0.53, 0.85)
  }
  c.restore()
  if (night) gradient(h * 0.83, h, ["#0f294500", "#143555ce"])
}
