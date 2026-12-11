// A steel katori of curry beside the kulcha meals list: the curry eases to the open meal's colour
// and the pieces in it (chana, paneer, chaap, matar...) pop in. `running` pauses while off screen.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float, RoundedBox } from '@react-three/drei'
import { meals } from '../data'

const { damp } = THREE.MathUtils

// bowl profile (radius, height) for a lathe: a shallow steel katori with a rolled lip
const PROFILE = [[0, -0.55], [0.7, -0.55], [0.95, -0.5], [1.1, -0.3], [1.2, 0], [1.26, 0.3], [1.3, 0.38], [1.24, 0.4], [1.18, 0.3], [1.12, 0], [1.02, -0.28], [0.88, -0.44], [0, -0.46]]
  .map(([x, y]) => new THREE.Vector2(x, y))

// scattered positions on the curry surface (golden-angle spiral)
const SPOTS = Array.from({ length: 14 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 14) * 0.85, a = i * 2.399
  return [Math.cos(a) * r, Math.sin(a) * r, (i * 0.7) % Math.PI]
})

function Piece({ kind, s }) {
  switch (kind) {
    case 'paneer': return <RoundedBox args={[0.2, 0.2, 0.2]} radius={0.03} scale={s}><meshPhysicalMaterial color="#fff3dc" roughness={0.6} /></RoundedBox>
    case 'chaap': return <mesh scale={s} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 0.3, 20]} /><meshPhysicalMaterial color="#a8501f" roughness={0.45} clearcoat={0.4} /></mesh>
    case 'matar': return <mesh scale={s * 0.7}><sphereGeometry args={[0.1, 20, 16]} /><meshPhysicalMaterial color="#5fae3a" roughness={0.3} clearcoat={1} /></mesh>
    case 'nutri': return <mesh scale={s}><icosahedronGeometry args={[0.11, 1]} /><meshPhysicalMaterial color="#c9955e" roughness={0.7} flatShading /></mesh>
    case 'dal': return <mesh scale={s * 0.6}><sphereGeometry args={[0.1, 16, 12]} /><meshPhysicalMaterial color="#2a0f06" roughness={0.3} clearcoat={1} /></mesh>
    default: return <mesh scale={[s, s * 0.9, s]}><icosahedronGeometry args={[0.11, 3]} /><meshPhysicalMaterial color="#d49a55" roughness={0.5} clearcoat={0.3} /></mesh>
  }
}

/** One set of pieces per kind; the open meal's set grows in, the rest shrink away. */
function Pieces({ kind, on }) {
  const ref = useRef()
  useFrame((_, dt) => {
    const s = damp(ref.current.scale.x, on ? 1 : 0.001, 8, dt)
    ref.current.scale.setScalar(s)
  })
  return (
    <group ref={ref} scale={on ? 1 : 0.001}>
      {SPOTS.map(([x, z, r], i) => (
        <group key={i} position={[x, 0.04, z]} rotation={[r, r * 2, 0]}><Piece kind={kind} s={1} /></group>
      ))}
      {kind === 'dal' && (
        <mesh position-y={0.03} rotation-x={-Math.PI / 2}><torusGeometry args={[0.35, 0.05, 12, 64]} /><meshPhysicalMaterial color="#fff6e6" roughness={0.2} clearcoat={1} /></mesh>
      )}
    </group>
  )
}

function Bowl({ active }) {
  const group = useRef()
  const curry = useRef()
  const target = useMemo(() => new THREE.Color(), [])
  const lathe = useMemo(() => new THREE.LatheGeometry(PROFILE, 96), [])
  const meal = meals[active]
  useFrame((state, dt) => {
    group.current.rotation.y += dt * 0.35
    group.current.rotation.x = damp(group.current.rotation.x, 0.55 - state.pointer.y * 0.25, 3, dt)
    target.set(meal.curry)
    curry.current.color.lerp(target, 1 - Math.exp(-6 * dt))
  })
  return (
    <group ref={group} rotation-x={0.55}>
      <mesh geometry={lathe}>
        <meshPhysicalMaterial color="#d9dde2" metalness={1} roughness={0.16} side={THREE.DoubleSide} />
      </mesh>
      {/* curry surface */}
      <mesh position-y={0.12} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.13, 96]} />
        <meshPhysicalMaterial ref={curry} color={meal.curry} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} />
      </mesh>
      {/* a sprig of coriander on top */}
      <mesh position={[0.25, 0.17, -0.2]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[0.16, 0.1, 1]}><circleGeometry args={[1, 24]} /><meshPhysicalMaterial color="#3f9a34" roughness={0.4} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.4, 0.17, -0.1]} rotation={[-Math.PI / 2, 0, -0.4]} scale={[0.13, 0.08, 1]}><circleGeometry args={[1, 24]} /><meshPhysicalMaterial color="#4fae3a" roughness={0.4} side={THREE.DoubleSide} /></mesh>
      <group position-y={0.12}>
        {['chana', 'dal', 'paneer', 'chaap', 'nutri', 'matar'].map((k) => <Pieces key={k} kind={k} on={meal.bits === k} />)}
      </group>
    </group>
  )
}

export default function Katori({ active = 0, running = true }) {
  return (
    <Canvas frameloop={running ? 'always' : 'never'} eventSource={document.documentElement} eventPrefix="client" dpr={[1, 1.75]} camera={{ position: [0, 0.4, 4.6], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" color="#ffb347" intensity={2} position={[4, -2, -4]} scale={4} />
      </Environment>
      <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.6}>
        <Bowl active={active} />
      </Float>
    </Canvas>
  )
}
