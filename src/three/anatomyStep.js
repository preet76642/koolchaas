// Shared by the anatomy 3D scene and its HTML labels (kept free of three.js so it stays in the main bundle).
const smooth = (x, a, b) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

/** From the pinned section's scroll (0..1): how far the layers have spread, and which layer is described (-1 = none yet). */
export function anatomyStep(p) {
  const spread = smooth(p, 0.02, 0.2)
  const active = p < 0.2 ? -1 : Math.min(4, Math.floor(((p - 0.2) / 0.78) * 5))
  return { spread, active }
}
