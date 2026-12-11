// "Anatomy of a kulcha": the five layers pull apart as you scroll and the one being described
// lights up while the rest fade back. `progress` is the pinned section's scroll (0..1).
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useKulchaTexture, kulchaGeometry, paintTexture, rng, useDispose } from './kulcha'
import { anatomyStep } from './anatomyStep'

const { damp, lerp } = THREE.MathUtils
const COMPACT = [0.34, 0.27, 0.1, 0.02, -0.05]
const EXPLODED = [2.3, 1.35, 0.4, -0.55, -1.5]

const stuffingTex = () => paintTexture((ctx, s) => {
  const r = rng(3)
  ctx.fillStyle = '#e4a840'; ctx.fillRect(0, 0, s, s)
  for (let i = 0; i < 260; i++) { ctx.fillStyle = ['#f0c56a', '#d38f2c', '#f6d58a'][i % 3]; ctx.beginPath(); ctx.arc(r() * s, r() * s, 6 + r() * 22, 0, 7); ctx.fill() }
  for (let i = 0; i < 90; i++) { ctx.strokeStyle = '#a2427a'; ctx.lineWidth = 3 + r() * 3; ctx.beginPath(); const x = r() * s, y = r() * s; ctx.arc(x, y, 8 + r() * 10, r() * 3, r() * 3 + 1.6); ctx.stroke() }
  for (let i = 0; i < 120; i++) { ctx.fillStyle = r() > 0.5 ? '#3f8f2e' : '#5aa63c'; ctx.fillRect(r() * s, r() * s, 3 + r() * 5, 3 + r() * 5) }
})
const doughTex = () => paintTexture((ctx, s) => {
  const r = rng(11)
  ctx.fillStyle = '#f3dfb4'; ctx.fillRect(0, 0, s, s)
  for (let i = 0; i < 70; i++) {
    const x = r() * s, y = r() * s, rad = 6 + r() * 26
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, 'rgba(120,64,20,0.55)'); g.addColorStop(1, 'rgba(120,64,20,0)')
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
})

function Masala() {
  const ref = useRef()
  const n = 120
  useEffect(() => {
    const r = rng(5), d = new THREE.Object3D(), c = new THREE.Color()
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.9
      d.position.set(Math.cos(a) * rad, r() * 0.06, Math.sin(a) * rad)
      d.rotation.set(r() * 0.6, r() * 6, r() * 0.6)
      d.scale.setScalar(0.6 + r() * 0.8)
      d.updateMatrix()
      ref.current.setMatrixAt(i, d.matrix)
      ref.current.setColorAt(i, c.set(i % 4 === 0 ? '#c9361f' : i % 3 === 0 ? '#2f7d27' : '#4fae3a'))
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[null, null, n]}>
      <boxGeometry args={[0.09, 0.012, 0.06]} />
      <meshStandardMaterial roughness={0.5} transparent />
    </instancedMesh>
  )
}

function Layers({ progress }) {
  const root = useRef()
  const layers = useRef([])
  const tex = useKulchaTexture()
  const top = useMemo(() => kulchaGeometry(0.14, 0.03), [])
  const stuff = useMemo(() => stuffingTex(), [])
  const dough = useMemo(() => doughTex(), [])
  useDispose(top, stuff, dough)
  const vw = useThree((s) => s.viewport.width)
  const fit = vw < 6 ? vw * 0.32 : Math.min(1.55, vw * 0.13)
  const shift = vw < 6 ? 0 : -vw * 0.05

  useFrame((state, dt) => {
    const { spread, active } = anatomyStep(progress.get())
    const r = root.current
    r.rotation.x = damp(r.rotation.x, lerp(0.95, 0.42, spread) - state.pointer.y * 0.1, 4, dt)
    r.rotation.y += dt * 0.18
    r.scale.setScalar(fit)
    r.position.x = shift
    r.position.y = vw < 6 ? 0.35 : 0
    layers.current.forEach((l, i) => {
      l.position.y = damp(l.position.y, lerp(COMPACT[i], EXPLODED[i] * 0.85, spread), 6, dt)
      l.scale.setScalar(damp(l.scale.x, active === i ? 1.1 : 1, 6, dt))
      const o = active < 0 || active === i ? 1 : 0.22
      l.traverse((m) => { if (m.material) { m.material.transparent = true; m.material.opacity = damp(m.material.opacity, o, 6, dt) } })
    })
  })

  const set = (i) => (el) => (layers.current[i] = el)
  return (
    <group ref={root}>
      <group ref={set(0)}><Masala /></group>
      <group ref={set(1)}>
        <RoundedBox args={[0.42, 0.22, 0.36]} radius={0.07} smoothness={6} position-y={0.1} rotation-y={0.5}>
          <meshPhysicalMaterial color="#fff4cf" roughness={0.12} clearcoat={1} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[0.42, 48]} /><meshPhysicalMaterial color="#ffe7a0" roughness={0.05} clearcoat={1} /></mesh>
      </group>
      <group ref={set(2)}>
        <mesh geometry={top}><meshPhysicalMaterial map={tex} roughness={0.5} clearcoat={0.35} /></mesh>
      </group>
      <group ref={set(3)}>
        <mesh>
          <cylinderGeometry args={[0.92, 0.95, 0.1, 96]} />
          <meshStandardMaterial attach="material-0" color="#d9993a" roughness={0.8} />
          <meshStandardMaterial attach="material-1" map={stuff} roughness={0.7} />
          <meshStandardMaterial attach="material-2" color="#c98a30" roughness={0.8} />
        </mesh>
      </group>
      <group ref={set(4)}>
        <mesh>
          <cylinderGeometry args={[1, 0.98, 0.06, 96]} />
          <meshStandardMaterial attach="material-0" color="#e2c48e" roughness={0.9} />
          <meshStandardMaterial attach="material-1" map={dough} roughness={0.85} />
          <meshStandardMaterial attach="material-2" map={dough} roughness={0.85} />
        </mesh>
      </group>
    </group>
  )
}

export default function AnatomyScene({ progress, active = true }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} eventSource={document.documentElement} eventPrefix="client" dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 38 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 4]} intensity={2.2} color="#ffe2b0" />
      <pointLight position={[-4, -3, 2]} intensity={30} color="#ff6a1a" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#ffe6c0" position={[0, 5, 5]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={2.5} color="#ff7a1a" position={[0, -3, -4]} scale={6} />
      </Environment>
      <Layers progress={progress} />
    </Canvas>
  )
}
