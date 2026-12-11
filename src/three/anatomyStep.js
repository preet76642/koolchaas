// Shared by the anatomy 3D scene and its HTML labels (kept free of three.js so it stays in the main bundle).
const smooth = (x, a, b) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}
const START = 0.12 // the first stretch of scroll only pulls the layers apart
const LAYERS = 5

/** From the pinned section's scroll (0..1): how far the layers have spread, and which layer is described (-1 = none yet). */
export function anatomyStep(p) {
  const spread = smooth(p, 0, START)
  const active = p < START ? -1 : Math.min(LAYERS - 1, Math.floor(((p - START) / (1 - START)) * LAYERS))
  return { spread, active }
}

/** The scroll progress at the middle of layer i, for jumping straight to it. */
export const layerAt = (i) => START + ((i + 0.5) / LAYERS) * (1 - START)
