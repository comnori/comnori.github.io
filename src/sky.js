// Both arcs follow the site's Seoul clock. A manual theme swaps the body on the same arc.
export const sunrise = 8
export const sunset = 20

export function skyPosition(minutes, view) {
  const { width, height, mobile, introTop = height * 0.25, headerBottom = height * 0.08 } = view
  const period = (sunset - sunrise) * 60
  const progress = ((minutes + period - sunrise * 60) % period) / period
  const angle = Math.PI * progress
  const altitude = Math.sin(angle)

  // Fit the upper arc into the clear sky between the navigation and the introduction.
  const room = Math.max(12, (introTop - headerBottom - 12) / 2)
  const radius = mobile
    ? Math.min(room, width * 0.05, height * 0.037)
    : Math.min(room, (view.introLeft ?? width * 0.09) * 0.34, height * 0.05)
  const clearance = headerBottom + radius + 4
  // The desktop profile occupies the west side. Descend close to the left edge.
  const west = !mobile && progress > 0.5
  const horizon = mobile ? introTop + Math.min(0.18 * width, 0.12 * height) : height * (west ? 0.53 : 0.405)
  const span = width / 2 - radius - width * 0.01
  const x = width / 2 + span * Math.cos(angle) * (west ? 1 + 0.42 * altitude ** 2 : 1)
  const elevation = (1 - altitude) ** (west ? 5 : mobile ? 3 : 2)
  const lift = mobile ? 0 : Math.min(height * 0.03, Math.max(0, width - 960) * 0.07)
  const y = clearance + (horizon - clearance) * elevation - lift * altitude ** 16
  return { x, y, radius, progress }
}
