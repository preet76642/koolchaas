// Shared by the 3D scene and the HTML overlay (kept free of three.js so it stays in the main bundle).
import { chapters } from '../data'

export const STEPS = chapters.length // hero is step 0, chapters are 1..STEPS

const smooth = (x, a, b) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

/** Continuous state from scroll progress (0..1): holds on each step, then flips quickly to the next. */
export function stepValue(progress) {
  const p = progress * STEPS
  const k = Math.floor(p)
  return Math.min(k + smooth(p - k, 0.45, 1), STEPS)
}
