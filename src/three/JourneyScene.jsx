// One kulcha that travels down the whole page.
// Sections mark where it should rest with an element carrying `data-slot` (optional `data-hide` to dive
// into that spot and vanish, `data-lassi` to bring the lassi glass along). The scene reads those spots
// every frame and glides between the two either side of the screen's middle, flipping as it flies.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useKulchaTexture, kulchaGeometry, steamTexture, paintTexture, rng, signalReady, useDispose } from './kulcha'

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
      vis: 'hide' in el.dataset ? 0 : 1, lassi: 'lassi' in el.dataset ? 1 : 0,
    }
    if (s.y <= vc) a = s
    else if (!b) { b = s; break }
  }
  if (!a && !b) return null
  if (!a || !b) return { ...(a || b), fly: 0, dir: 0 }
  const t = ease(clamp((vc - a.y) / (b.y - a.y), 0, 1))
  return {
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), size: lerp(a.size, b.size, t),
    vis: lerp(a.vis, b.vis, t), lassi: lerp(a.lassi, b.lassi, t),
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

/** A tall glass of sweet lassi: frothy top with saffron and pistachio, a mint sprig and a striped straw. */
function Lassi() {
  const glass = useMemo(() => new THREE.LatheGeometry(
    [[0, 0], [0.34, 0], [0.36, 0.03], [0.45, 1.72], [0.43, 1.72], [0.335, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 48), [])
  const milk = useMemo(() => new THREE.LatheGeometry(
    [[0, 0.1], [0.33, 0.1], [0.41, 1.42], [0, 1.42]].map(([x, y]) => new THREE.Vector2(x, y)), 48), [])
  const foam = useMemo(() => paintTexture((ctx, s) => {
    ctx.fillStyle = '#fbf3e0'; ctx.fillRect(0, 0, s, s)
    const r = rng(7)
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = i % 3 ? 'rgba(236,222,190,0.9)' : 'rgba(255,255,255,0.9)'
      ctx.beginPath(); ctx.arc(r() * s, r() * s, 6 + r() * 16, 0, 7); ctx.fill()
    }
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = i % 2 ? '#e0861a' : '#8fae3c'
      ctx.fillRect(s * 0.25 + r() * s * 0.5, s * 0.25 + r() * s * 0.5, 5 + r() * 6, 3 + r() * 3)
    }
  }, 256), [])
  const stripes = useMemo(() => {
    const t = paintTexture((ctx, s) => {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s, s)
      ctx.fillStyle = '#d8342b'
      for (let i = 0; i < 8; i++) ctx.fillRect(0, i * s / 8, s, s / 16)
    }, 64)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1, 3)
    return t
  }, [])
  useDispose(glass, milk, foam, stripes)
  return (
    <group position-y={-0.86}>
      <mesh geometry={milk} renderOrder={1}>
        <meshStandardMaterial color="#f3e8cf" roughness={0.55} />
      </mesh>
      <mesh position-y={1.42} rotation-x={-Math.PI / 2} renderOrder={1}>
        <circleGeometry args={[0.41, 40]} />
        <meshStandardMaterial map={foam} roughness={0.8} />
      </mesh>
      <mesh geometry={glass} renderOrder={2}>
        <meshPhysicalMaterial color="#ffffff" roughness={0.04} clearcoat={1} transparent opacity={0.22} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.16, 1.78, 0]} rotation-z={-0.32} renderOrder={1}>
        <cylinderGeometry args={[0.035, 0.035, 1.3, 12]} />
        <meshStandardMaterial map={stripes} roughness={0.4} />
      </mesh>
      {[[-0.12, 1.48, 0.08, 0.5], [-0.02, 1.5, -0.06, -0.6], [-0.2, 1.5, -0.04, 1.6]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.5, r, 0.3]} scale={[0.13, 0.025, 0.075]}>
          <sphereGeometry args={[1, 16, 8]} />
          <meshStandardMaterial color={i === 2 ? '#4e9a3a' : '#3d8530'} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function Traveller() {
  const tex = useKulchaTexture()
  const geo = useMemo(() => kulchaGeometry(0.15), [])
  useDispose(geo)
  const root = useRef(), kulcha = useRef(), spin = useRef(), butter = useRef(), lassi = useRef()
  const steam = useRef(0)
  const slots = useRef([])
  const frame = useRef(0)
  const scrollV = useRef({ last: 0, v: 0 })

  useEffect(() => {
    const find = () => { slots.current = [...document.querySelectorAll('[data-slot]')] }
    find()
    const mo = new MutationObserver(find)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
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

    // the kulcha moves aside a little to make room when the lassi is with it
    const unit = m.size * k * (small ? 0.4 : 0.36) * (m.lassi ? 1 - m.lassi * 0.12 : 1)
    const x = (m.x - innerWidth / 2) * k, y = -(m.y - innerHeight / 2) * k
    const r = root.current
    r.position.x = damp(r.position.x, x, 14, dt)
    r.position.y = damp(r.position.y, y, 14, dt)

    const kk = kulcha.current
    const target = Math.max(unit * m.vis, 0.0001)
    kk.scale.setScalar(damp(kk.scale.x, target, 9, dt))
    kk.position.x = damp(kk.position.x, -m.lassi * unit * 0.55, 8, dt)
    // face-up and resting at a slot; tips towards you and banks into the turn while flying
    kk.rotation.x = damp(kk.rotation.x, 0.62 + m.fly * 0.55 - state.pointer.y * 0.12, 6, dt)
    kk.rotation.z = damp(kk.rotation.z, -0.12 + m.fly * 0.35 * m.dir + state.pointer.x * 0.1, 6, dt)
    spin.current.rotation.y += dt * (0.3 + clamp(Math.abs(sv.v) * 0.004, 0, 6))
    butter.current.scale.y = 0.8 + Math.sin(state.clock.elapsedTime * 0.7) * 0.12
    steam.current = damp(steam.current, (1 - m.fly) * m.vis, 4, dt)

    // the lassi rises in from below and settles beside the kulcha
    const l = lassi.current
    const ls = unit * 0.95 * m.lassi * m.vis
    l.visible = ls > 0.002
    l.scale.setScalar(damp(l.scale.x, Math.max(ls, 0.0001), 7, dt))
    l.position.x = damp(l.position.x, unit * 0.85, 8, dt)
    l.position.y = damp(l.position.y, -unit * 0.05 - (1 - m.lassi) * unit * 1.6, 7, dt)
    l.rotation.y = state.clock.elapsedTime * 0.25
    l.rotation.z = damp(l.rotation.z, -0.06 + m.fly * 0.12 * m.dir, 5, dt)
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
      <group ref={lassi} scale={0.0001} visible={false}><Lassi /></group>
    </group>
  )
}

export default function JourneyScene() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, CAM_Z], fov: FOV }} gl={{ alpha: true, antialias: true }} onCreated={signalReady}>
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
