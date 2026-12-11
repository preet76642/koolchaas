// The pinned 3D stage: a brass thali that flips between dishes as you scroll, with chana,
// onion rings and green chillies floating around it. `progress` is a framer-motion value (0..1).
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Float, ContactShadows } from '@react-three/drei'
import { chapters, KULCHA_TOP } from '../data'
import { STEPS, stepValue } from './step'

const { damp, lerp } = THREE.MathUtils
const R = 2 // thali radius
const FACE = 1.78 // radius of the photo inside the rim
const SIZE = 1024

/** One round face texture: dark plate, the dish photo cropped to fill it, a soft inner shadow. */
function makeFace(src, contain = false) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = SIZE
  const ctx = cv.getContext('2d')
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const paint = (img) => {
    const g = ctx.createRadialGradient(SIZE / 2, SIZE / 2, 0, SIZE / 2, SIZE / 2, SIZE / 2)
    g.addColorStop(0, '#3a1d0c'); g.addColorStop(1, '#1a0a02')
    ctx.fillStyle = g; ctx.fillRect(0, 0, SIZE, SIZE)
    if (img) {
      const s = contain ? (SIZE * 0.94) / Math.max(img.width, img.height) : SIZE / Math.min(img.width, img.height)
      const w = img.width * s, h = img.height * s
      ctx.drawImage(img, (SIZE - w) / 2, (SIZE - h) / 2, w, h)
    }
    // inner shadow so the photo sits down inside the thali
    const sh = ctx.createRadialGradient(SIZE / 2, SIZE / 2, SIZE * 0.36, SIZE / 2, SIZE / 2, SIZE / 2)
    sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(20,8,0,0.55)')
    ctx.fillStyle = sh; ctx.fillRect(0, 0, SIZE, SIZE)
    tex.needsUpdate = true
  }
  paint(null)
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => paint(img)
  img.src = src
  return tex
}

function Thali({ progress, faces }) {
  const group = useRef()
  const front = useRef()
  const back = useRef()
  const vw = useThree((s) => s.viewport.width)
  const mobile = vw < 6
  const fit = mobile ? 0.55 : 0.86

  useFrame((state, dt) => {
    const q = stepValue(progress.get())
    const g = group.current
    const hero = 1 - Math.min(q, 1) // 1 on hero, 0 from chapter 1 on
    // on the right and lying back like a plate on the table in the hero, upright and centred for chapters
    const tx = mobile ? 0 : lerp(0, 2.2, hero)
    const ty = mobile ? lerp(-0.2, -2.1, hero) : lerp(-0.05, -0.1, hero)
    g.position.x = damp(g.position.x, tx, 6, dt)
    g.position.y = damp(g.position.y, ty, 6, dt)
    g.rotation.y = damp(g.rotation.y, q * Math.PI + state.pointer.x * 0.25, 8, dt)
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.15 - hero * 0.95, 5, dt)
    g.rotation.z = damp(g.rotation.z, hero * 0.12, 6, dt)
    g.scale.setScalar(damp(g.scale.x, fit * (1 + hero * 0.08), 6, dt))
    // the photo spins slowly like a plate on a turntable
    front.current.rotation.z = state.clock.elapsedTime * 0.06
    back.current.rotation.z = -state.clock.elapsedTime * 0.06
    // front shows even steps, back shows odd steps; each swaps while facing away
    const f = Math.min(2 * Math.round(q / 2), STEPS)
    const b = Math.min(2 * Math.floor(q / 2) + 1, STEPS)
    if (front.current.material.map !== faces[f]) front.current.material.map = faces[f]
    if (back.current.material.map !== faces[b]) back.current.material.map = faces[b]
  })

  const brass = <meshPhysicalMaterial color="#d6a849" metalness={1} roughness={0.22} clearcoat={0.6} clearcoatRoughness={0.2} />
  return (
    <group ref={group}>
      <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.3}>
        {/* body */}
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[R, R, 0.16, 96]} />
          {brass}
        </mesh>
        {/* raised rim on both sides */}
        <mesh position-z={0.06}><torusGeometry args={[R - 0.08, 0.1, 24, 128]} />{brass}</mesh>
        <mesh position-z={-0.06}><torusGeometry args={[R - 0.08, 0.1, 24, 128]} />{brass}</mesh>
        <mesh ref={front} position-z={0.082}>
          <circleGeometry args={[FACE, 96]} />
          <meshBasicMaterial map={faces[0]} toneMapped={false} />
        </mesh>
        <mesh ref={back} position-z={-0.082} rotation-y={Math.PI}>
          <circleGeometry args={[FACE, 96]} />
          <meshBasicMaterial map={faces[1]} toneMapped={false} />
        </mesh>
      </Float>
    </group>
  )
}

/** Chana, onion rings and green chillies drifting around the thali, nudged by the pointer. */
const BITS = [
  { type: 'chana', p: [-3.6, 1.9, -1], s: 0.22 }, { type: 'chana', p: [3.3, -2.2, 0.5], s: 0.18 },
  { type: 'chana', p: [-2.6, -2.4, 0.8], s: 0.16 }, { type: 'chana', p: [4.4, 1.6, -1.6], s: 0.2 },
  { type: 'onion', p: [-4.2, -0.6, -0.6], s: 0.34 }, { type: 'onion', p: [3.9, 2.6, -1.2], s: 0.28 },
  { type: 'chilli', p: [-3.1, 2.8, -0.4], s: 0.5 }, { type: 'chilli', p: [2.8, -2.9, -0.2], s: 0.42 },
  { type: 'leaf', p: [-1.6, 3.0, -1.4], s: 0.3 }, { type: 'leaf', p: [1.4, -3.1, 0.2], s: 0.26 },
]
function Bit({ type, s }) {
  if (type === 'chana') return <mesh scale={[s, s * 0.9, s]}><icosahedronGeometry args={[1, 3]} /><meshPhysicalMaterial color="#c9893f" roughness={0.55} clearcoat={0.3} /></mesh>
  if (type === 'onion') return <mesh scale={s}><torusGeometry args={[1, 0.16, 16, 48]} /><meshPhysicalMaterial color="#b0417a" roughness={0.3} transmission={0.2} clearcoat={1} /></mesh>
  if (type === 'chilli') return <mesh scale={s} rotation-z={0.8}><capsuleGeometry args={[0.16, 1.4, 8, 16]} /><meshPhysicalMaterial color="#2f8a2c" roughness={0.25} clearcoat={1} /></mesh>
  return <mesh scale={[s, s * 0.6, s * 0.12]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#4f9f3a" roughness={0.4} side={THREE.DoubleSide} /></mesh>
}
function Garnish({ progress }) {
  const group = useRef()
  useFrame((state, dt) => {
    const q = stepValue(progress.get())
    const g = group.current
    g.rotation.y = damp(g.rotation.y, state.pointer.x * 0.25 + q * 0.4, 3, dt)
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.15, 3, dt)
    // spread out a little more once the chapters start
    g.scale.setScalar(damp(g.scale.x, 1 + Math.min(q, 1) * 0.12, 4, dt))
  })
  return (
    <group ref={group}>
      {BITS.map((b, i) => (
        <Float key={i} speed={1.4 + (i % 4) * 0.3} rotationIntensity={1.4} floatIntensity={1.2}>
          <group position={b.p}><Bit {...b} /></group>
        </Float>
      ))}
    </group>
  )
}

function Studio() {
  return (
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={3} position={[0, 4, 6]} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2} color="#ffe1a8" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 1, 1]} />
      <Lightformer form="rect" intensity={2} position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 1, 1]} />
      <Lightformer form="ring" color="#ff9a3c" intensity={2.5} position={[0, 0, -6]} scale={6} />
    </Environment>
  )
}

// Tell the preloader once the first frames (and their shader compile) are done, so its exit stays smooth.
function signalReady() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    window.__stageReady = true
    window.dispatchEvent(new Event('stage-ready'))
  }))
}

export default function ThaliScene({ progress }) {
  const faces = useMemo(() => [makeFace(KULCHA_TOP, true), ...chapters.map((c) => makeFace(c.img))], [])
  useEffect(() => () => faces.forEach((t) => t.dispose()), [faces])
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 9], fov: 38 }} gl={{ alpha: true, antialias: true }} onCreated={signalReady}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <Studio />
      <Garnish progress={progress} />
      <Thali progress={progress} faces={faces} />
      <ContactShadows position={[0, -2.8, 0]} opacity={0.2} scale={12} blur={3.2} far={4} />
    </Canvas>
  )
}
