// Hero: a giant kulcha with melting butter, steam and a swirl of coriander and chilli flakes.
// Drag to spin it; scrolling the hero away (`progress` 0..1) tips it up towards you and lifts it out.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useKulchaTexture, kulchaGeometry, steamTexture, rng, signalReady, useDispose } from './kulcha'

const { damp, lerp } = THREE.MathUtils
const FLAKES = 150

function Flakes() {
  const ref = useRef()
  const data = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: FLAKES }, () => ({
      rad: 1.25 + r() * 1.3, ang: r() * Math.PI * 2, y: (r() - 0.5) * 0.9, spd: 0.15 + r() * 0.35,
      rx: r() * 6, ry: r() * 6, s: 0.5 + r() * 0.9, bob: r() * 6,
    }))
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    const palette = ['#3f9a34', '#58b246', '#2f7d27', '#c9361f', '#e0a526']
    const c = new THREE.Color()
    data.forEach((_, i) => ref.current.setColorAt(i, c.set(palette[i % 5 === 3 ? 3 : i % 7 === 0 ? 4 : i % 3])))
    ref.current.instanceColor.needsUpdate = true
  }, [data])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    data.forEach((d, i) => {
      const a = d.ang + t * d.spd
      dummy.position.set(Math.cos(a) * d.rad, d.y + Math.sin(t + d.bob) * 0.12, Math.sin(a) * d.rad)
      dummy.rotation.set(d.rx + t * 0.8, d.ry + t * 0.6, 0)
      dummy.scale.setScalar(d.s)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[null, null, FLAKES]}>
      <boxGeometry args={[0.07, 0.012, 0.045]} />
      <meshStandardMaterial roughness={0.5} />
    </instancedMesh>
  )
}

function Steam() {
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
      sp.material.opacity = Math.sin(k * Math.PI) * 0.35
    })
  })
  return seeds.map((s, i) => (
    <sprite key={i} ref={(el) => (puffs.current[i] = el)}>
      <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} />
    </sprite>
  ))
}

function Kulcha({ progress }) {
  const outer = useRef()
  const inner = useRef()
  const butter = useRef()
  const tex = useKulchaTexture()
  const geo = useMemo(() => kulchaGeometry(0.15), [])
  useDispose(geo)
  const gl = useThree((s) => s.gl)
  const vw = useThree((s) => s.viewport.width)
  const mobile = vw < 6
  const spin = useRef({ angle: 0, v: 0.3, drag: false, last: 0 })

  // drag anywhere on the canvas to spin; it keeps the momentum, then settles back to a slow turn
  useEffect(() => {
    const el = gl.domElement, s = spin.current
    const down = (e) => { s.drag = true; s.last = e.clientX }
    const move = (e) => {
      if (!s.drag) return
      const d = (e.clientX - s.last) * 0.01
      s.last = e.clientX; s.angle += d; s.v = THREE.MathUtils.clamp(d * 60, -12, 12)
    }
    const up = () => { s.drag = false }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [gl])

  useFrame((state, dt) => {
    const p = progress.get()
    const s = spin.current
    if (!s.drag) { s.v = damp(s.v, 0.3, 1.2, dt); s.angle += s.v * dt }
    inner.current.rotation.y = s.angle
    const o = outer.current
    const base = mobile ? 1.05 : 1.45
    o.scale.setScalar(damp(o.scale.x, base * (1 + p * 0.5), 5, dt))
    o.position.y = damp(o.position.y, (mobile ? -0.55 : -0.1) + p * 2.2, 5, dt)
    o.rotation.x = damp(o.rotation.x, lerp(0.62, 1.35, p) - state.pointer.y * 0.12, 4, dt)
    o.rotation.z = damp(o.rotation.z, -0.12 + state.pointer.x * 0.1, 4, dt)
    // butter slowly slumps and recovers
    butter.current.scale.y = 0.8 + Math.sin(state.clock.elapsedTime * 0.7) * 0.12
  })

  return (
    <group ref={outer} scale={0.01}>
      <group ref={inner}>
        <mesh geometry={geo}>
          <meshPhysicalMaterial map={tex} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.35} sheen={0.4} sheenColor="#ffd9a0" />
        </mesh>
        {/* melting white butter with a glossy puddle */}
        <mesh position={[0.05, 0.152, 0.02]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.36, 48]} />
          <meshPhysicalMaterial color="#ffe9a8" roughness={0.05} clearcoat={1} transparent opacity={0.75} />
        </mesh>
        <RoundedBox ref={butter} args={[0.36, 0.2, 0.32]} radius={0.06} smoothness={6} position={[0.05, 0.2, 0.02]} rotation-y={0.4}>
          <meshPhysicalMaterial color="#fff4cf" roughness={0.12} clearcoat={1} transmission={0.15} thickness={0.3} />
        </RoundedBox>
      </group>
      <Flakes />
      <group scale={1 / 2.15}><Steam /></group>
    </group>
  )
}

export default function HeroScene({ progress, running = true }) {
  return (
    <Canvas frameloop={running ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 35 }} gl={{ alpha: true, antialias: true }} onCreated={signalReady}>
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} color="#ffe2b0" />
      <pointLight position={[-4, -2, 3]} intensity={40} color="#ff6a1a" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#ffe6c0" position={[0, 5, 5]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff7a1a" position={[0, -3, -4]} scale={6} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
      <Kulcha progress={progress} />
    </Canvas>
  )
}
