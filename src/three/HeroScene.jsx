// Hero: a giant kulcha with melting butter, steam and gentle steam.
// Drag to spin it; scrolling the hero away (`progress` 0..1) tips it up towards you and lifts it out.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useKulchaTexture, kulchaGeometry, steamTexture, signalReady, useDispose } from './kulcha'

const { damp, lerp } = THREE.MathUtils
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
    const base = mobile ? 0.85 : Math.min(1.75, vw * 0.19)
    o.scale.setScalar(damp(o.scale.x, base * (1 + p * 0.25), 5, dt))
    o.position.x = mobile ? 0 : vw * 0.2
    o.position.y = damp(o.position.y, (mobile ? 1.1 : -0.05) + p * 1.6, 5, dt)
    o.rotation.x = damp(o.rotation.x, lerp(0.62, 1.35, p) - state.pointer.y * 0.12, 4, dt)
    o.rotation.z = damp(o.rotation.z, -0.12 + state.pointer.x * 0.1, 4, dt)
    // butter slowly slumps and recovers
    butter.current.scale.y = 0.8 + Math.sin(state.clock.elapsedTime * 0.7) * 0.12
  })

  return (
    <group ref={outer} scale={0.01}>
      <group ref={inner}>
        <mesh geometry={geo}>
          <meshPhysicalMaterial map={tex} roughness={0.5} clearcoat={0.4} clearcoatRoughness={0.35} />
        </mesh>
        {/* melting white butter with a glossy puddle */}
        <mesh position={[0.05, 0.152, 0.02]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.36, 48]} />
          <meshPhysicalMaterial color="#ffe9a8" roughness={0.05} clearcoat={1} transparent opacity={0.75} />
        </mesh>
        <RoundedBox ref={butter} args={[0.36, 0.2, 0.32]} radius={0.06} smoothness={4} position={[0.05, 0.2, 0.02]} rotation-y={0.4}>
          <meshPhysicalMaterial color="#fff4cf" roughness={0.15} clearcoat={1} />
        </RoundedBox>
      </group>
      <group scale={1 / 2.15}><Steam /></group>
    </group>
  )
}

export default function HeroScene({ progress, running = true }) {
  return (
    <Canvas frameloop={running ? 'always' : 'demand'} dpr={[1, 1.5]} camera={{ position: [0, 0, 8], fov: 35 }} gl={{ alpha: true, antialias: true }} onCreated={signalReady}>
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} color="#ffe2b0" />
      <pointLight position={[-4, -2, 3]} intensity={40} color="#ff6a1a" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} color="#ffe6c0" position={[0, 5, 5]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff7a1a" position={[0, -3, -4]} scale={6} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
      <Kulcha progress={progress} />
    </Canvas>
  )
}
