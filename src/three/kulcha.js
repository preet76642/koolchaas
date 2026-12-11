// Shared 3D pieces: the kulcha photo texture, a puffy kulcha mesh shape, painted textures and the warm studio light.
import { useEffect, useMemo, useState } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { KULCHA_TOP } from '../data'

/** The brand's top-down kulcha photo. Each canvas gets its own copy (textures shared between WebGL
 *  contexts can come out black), and the scene redraws once the image is in. */
export function useKulchaTexture() {
  const invalidate = useThree((s) => s.invalidate)
  const maxAniso = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  const [, setReady] = useState(false)
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(KULCHA_TOP, () => { setReady(true); invalidate() })
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, maxAniso)
    return t
  }, [invalidate, maxAniso])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

/** A flattened, slightly wobbly sphere: a kulcha of radius 1, `puff` tall on top, with a planar photo map. */
export function kulchaGeometry(puff = 0.14, under = 0.06) {
  const g = new THREE.SphereGeometry(1, 96, 48)
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const a = Math.atan2(z, x)
    const wob = 1 + Math.sin(a * 5) * 0.015 + Math.sin(a * 11 + 1) * 0.01
    const bump = y > 0 ? 1 + Math.sin(x * 9) * Math.cos(z * 7) * 0.08 : 1
    p.setXYZ(i, x * wob, y * (y > 0 ? puff * bump : under), z * wob)
    // the photo's kulcha fills ~94% of its square
    uv.setXY(i, 0.5 + x * wob * 0.47, 0.5 - z * wob * 0.47)
  }
  g.computeVertexNormals()
  return g
}

/** Paints a square canvas and returns it as a texture. */
export function paintTexture(draw, size = 512) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  draw(cv.getContext('2d'), size)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// a small seeded random so painted textures look the same on every visit
export function rng(seed = 1) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

export const steamTexture = () => paintTexture((ctx, s) => {
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.4, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s)
}, 128)

export function useDispose(...things) {
  useEffect(() => () => things.forEach((t) => t?.dispose?.()), things) // eslint-disable-line react-hooks/exhaustive-deps
}

// Tell the preloader once the first frames (and their shader compile) are done, so its exit stays smooth.
export function signalReady() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    window.__stageReady = true
    window.dispatchEvent(new Event('stage-ready'))
  }))
}
