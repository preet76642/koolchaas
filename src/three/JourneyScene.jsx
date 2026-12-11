// One kulcha that travels down the whole page.
// Sections mark where it should rest with an element carrying `data-slot` (optional `data-hide` to dive
// into that spot and vanish, `data-drink="lassi|shikanji|chaach"` to bring that drink along). The scene reads those spots
// every frame and glides between the two either side of the screen's middle, flipping as it flies.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useKulchaTexture, kulchaGeometry, steamTexture, signalReady, useDispose } from './kulcha'
import { WP } from '../data'

const { damp, clamp, lerp } = THREE.MathUtils
const FOV = 35, CAM_Z = 8
const WORLD_H = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z
const ease = (t) => t * t * (3 - 2 * t)

/** Where the kulcha should be right now, in screen pixels, from the slots around the screen's middle. */
function measure(slots) {
  const vc = innerHeight / 2
  let a = null, b = null
  for (const el of slots) {
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    const s = {
      x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height),
      vis: 'hide' in el.dataset ? 0 : 1, drink: el.dataset.drink || '',
    }
    if (s.y <= vc) a = s
    else if (!b) { b = s; break }
  }
  if (!a && !b) return null
  if (!a || !b) { const s = a || b; return { ...s, drinks: { [s.drink]: 1 }, fly: 0, dir: 0 } }
  const t = ease(clamp((vc - a.y) / (b.y - a.y), 0, 1))
  return {
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), size: lerp(a.size, b.size, t),
    vis: lerp(a.vis, b.vis, t),
    // the drink of the spot we're leaving sinks away as the next one's rises in
    drinks: a.drink === b.drink ? { [a.drink]: 1 } : { [a.drink]: 1 - t, [b.drink]: t },
    fly: Math.sin(t * Math.PI), dir: Math.sign(b.x - a.x) || 1,
  }
}

function Steam({ live }) {
  const tex = useMemo(() => steamTexture(), [])
  useDispose(tex)
  const puffs = useRef([])
  const seeds = useMemo(() => [0, 0.2, 0.4, 0.6, 0.8].map((o, i) => ({ o, x: (i - 2) * 0.22 })), [])
  useFrame(({ clock }) => {
    seeds.forEach((s, i) => {
      const sp = puffs.current[i]
      const k = (clock.elapsedTime * 0.18 + s.o) % 1
      sp.position.set(s.x + Math.sin(k * 6 + i) * 0.25, 0.3 + k * 2.4, 0)
      sp.scale.setScalar(0.8 + k * 1.8)
      sp.material.opacity = Math.sin(k * Math.PI) * 0.35 * live.current
    })
  })
  return seeds.map((s, i) => (
    <sprite key={i} ref={(el) => (puffs.current[i] = el)}>
      <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} />
    </sprite>
  ))
}

/** A real drink photo from the menu, cropped to the glass, standing beside the kulcha. */
const DRINK_PHOTOS = {
  lassi: { src: `${WP}/2026/11/Sweet-Lassi.webp`, crop: [150, 6, 334, 318] },
  shikanji: { src: `${WP}/2026/11/Shikanji.webp`, crop: [148, 8, 338, 316] },
  chaach: { src: `${WP}/2026/11/Masala-Chaach.webp`, crop: [152, 4, 306, 318] },
}
const PHOTO_W = 458, PHOTO_H = 324, DRINK_H = 1.9

function DrinkPhoto({ src, crop }) {
  const invalidate = useThree((s) => s.invalidate)
  const [x0, y0, x1, y1] = crop
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().load(src, () => invalidate())
    t.colorSpace = THREE.SRGBColorSpace
    t.repeat.set((x1 - x0) / PHOTO_W, (y1 - y0) / PHOTO_H)
    t.offset.set(x0 / PHOTO_W, 1 - y1 / PHOTO_H)
    return t
  }, [src, x0, y0, x1, y1, invalidate])
  useDispose(tex)
  return (
    <mesh>
      <planeGeometry args={[DRINK_H * (x1 - x0) / (y1 - y0), DRINK_H]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

const DRINKS = Object.fromEntries(Object.entries(DRINK_PHOTOS).map(([k, v]) => [k, () => <DrinkPhoto {...v} />]))

function Traveller() {
  const tex = useKulchaTexture()
  const geo = useMemo(() => kulchaGeometry(0.15), [])
  useDispose(geo)
  const root = useRef(), kulcha = useRef(), spin = useRef(), butter = useRef()
  const drinks = useRef({})
  const steam = useRef(0)
  const slots = useRef([])
  const frame = useRef(0)
  const scrollV = useRef({ last: 0, v: 0 })
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const find = () => { slots.current = [...document.querySelectorAll('[data-slot]')] }
    find()
    const mo = new MutationObserver(find)
    mo.observe(document.body, { childList: true, subtree: true })
    const move = (e) => { pointer.current.x = (e.clientX / innerWidth) * 2 - 1; pointer.current.y = -(e.clientY / innerHeight) * 2 + 1 }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { mo.disconnect(); window.removeEventListener('pointermove', move) }
  }, [])

  useFrame((state, dt) => {
    if (frame.current++ % 120 === 0 && !slots.current.length) slots.current = [...document.querySelectorAll('[data-slot]')]
    const m = measure(slots.current)
    if (!m) return
    const k = WORLD_H / innerHeight
    const small = innerWidth < 768
    const sv = scrollV.current
    sv.v = damp(sv.v, (scrollY - sv.last) / Math.max(dt, 1 / 120), 6, dt)
    sv.last = scrollY

    // how much of a drink is with the kulcha right now; the kulcha moves aside a little to make room
    const withDrink = Object.entries(m.drinks).reduce((sum, [d, f]) => sum + (d ? f : 0), 0)
    const unit = m.size * k * (small ? 0.4 : 0.36) * (1 - withDrink * 0.12)
    const x = (m.x - innerWidth / 2) * k, y = -(m.y - innerHeight / 2) * k
    const r = root.current
    r.position.x = damp(r.position.x, x, 14, dt)
    r.position.y = damp(r.position.y, y, 14, dt)

    const kk = kulcha.current
    const target = Math.max(unit * m.vis, 0.0001)
    kk.scale.setScalar(damp(kk.scale.x, target, 9, dt))
    kk.position.x = damp(kk.position.x, -withDrink * unit * 0.55, 8, dt)
    // face-up and resting at a slot; tips towards you and banks into the turn while flying
    kk.rotation.x = damp(kk.rotation.x, 0.62 + m.fly * 0.55 - pointer.current.y * 0.12, 6, dt)
    kk.rotation.z = damp(kk.rotation.z, -0.12 + m.fly * 0.35 * m.dir + pointer.current.x * 0.1, 6, dt)
    spin.current.rotation.y += dt * (0.3 + clamp(Math.abs(sv.v) * 0.004, 0, 6))
    butter.current.scale.y = 0.8 + Math.sin(state.clock.elapsedTime * 0.7) * 0.12
    steam.current = damp(steam.current, (1 - m.fly) * m.vis, 4, dt)

    // each drink rises in from below when its spot is near, and sinks away when we move on
    for (const name in DRINKS) {
      const g = drinks.current[name]
      const f = m.drinks[name] || 0
      const ls = unit * 0.95 * f * m.vis
      g.visible = g.scale.x > 0.002 || ls > 0.002
      g.scale.setScalar(damp(g.scale.x, Math.max(ls, 0.0001), 7, dt))
      g.position.x = damp(g.position.x, unit * 0.85, 8, dt)
      g.position.y = damp(g.position.y, -unit * 0.05 - (1 - f) * unit * 1.6, 7, dt)
      g.rotation.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.12
      g.rotation.z = damp(g.rotation.z, -0.06 + m.fly * 0.12 * m.dir, 5, dt)
    }
  })

  return (
    <group ref={root}>
      <group ref={kulcha} scale={0.0001}>
        <group ref={spin}>
          <mesh geometry={geo}>
            <meshPhysicalMaterial map={tex} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.35} />
          </mesh>
          <mesh position={[0.05, 0.152, 0.02]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.36, 48]} />
            <meshPhysicalMaterial color="#ffe9a8" roughness={0.05} clearcoat={1} transparent opacity={0.75} />
          </mesh>
          <RoundedBox ref={butter} args={[0.36, 0.2, 0.32]} radius={0.06} smoothness={4} position={[0.05, 0.2, 0.02]} rotation-y={0.4}>
            <meshPhysicalMaterial color="#fff4cf" roughness={0.15} clearcoat={1} />
          </RoundedBox>
        </group>
        <group scale={1 / 2.15}><Steam live={steam} /></group>
      </group>
      {Object.entries(DRINKS).map(([name, Drink]) => (
        <group key={name} ref={(g) => (drinks.current[name] = g)} scale={0.0001} visible={false}><Drink /></group>
      ))}
    </group>
  )
}

export default function JourneyScene() {
  return (
    <Canvas style={{ pointerEvents: 'none' }} dpr={[1, 1.5]} camera={{ position: [0, 0, CAM_Z], fov: FOV }} gl={{ alpha: true, antialias: true }} onCreated={signalReady}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} color="#ffe2b0" />
      <pointLight position={[-4, -2, 3]} intensity={40} color="#ff6a1a" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} color="#ffe6c0" position={[0, 5, 5]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff7a1a" position={[0, -3, -4]} scale={6} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
      <Traveller />
    </Canvas>
  )
}
