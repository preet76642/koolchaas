// "Build your meal": a brass thali with the chosen kulcha (flips in when you switch), a steel katori
// whose curry and pieces follow the chosen curry, plus onion and chutney on the side.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, ContactShadows } from '@react-three/drei'
import { curries } from '../data'
import { useKulchaTexture, kulchaGeometry, useDispose } from './kulcha'

const { damp } = THREE.MathUtils
const PROFILE = [[0, -0.55], [0.7, -0.55], [0.95, -0.5], [1.1, -0.3], [1.2, 0], [1.26, 0.3], [1.3, 0.38], [1.24, 0.4], [1.18, 0.3], [1.12, 0], [1.02, -0.28], [0.88, -0.44], [0, -0.46]]
  .map(([x, y]) => new THREE.Vector2(x, y))
const SPOTS = Array.from({ length: 13 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 13) * 0.85, a = i * 2.399
  return [Math.cos(a) * r, Math.sin(a) * r, (i * 0.7) % Math.PI]
})
const steel = <meshPhysicalMaterial color="#dfe3e8" metalness={1} roughness={0.15} side={THREE.DoubleSide} />
const brass = <meshPhysicalMaterial color="#d6a849" metalness={1} roughness={0.25} clearcoat={0.5} />

function Piece({ kind }) {
  switch (kind) {
    case 'paneer': return <RoundedBox args={[0.2, 0.2, 0.2]} radius={0.03}><meshPhysicalMaterial color="#fff3dc" roughness={0.6} /></RoundedBox>
    case 'chaap': return <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 0.3, 20]} /><meshPhysicalMaterial color="#a8501f" roughness={0.45} clearcoat={0.4} /></mesh>
    case 'matar': return <mesh scale={0.7}><sphereGeometry args={[0.1, 20, 16]} /><meshPhysicalMaterial color="#5fae3a" roughness={0.3} clearcoat={1} /></mesh>
    case 'nutri': return <mesh><icosahedronGeometry args={[0.11, 1]} /><meshPhysicalMaterial color="#c9955e" roughness={0.7} flatShading /></mesh>
    case 'dal': return <mesh scale={0.6}><sphereGeometry args={[0.1, 16, 12]} /><meshPhysicalMaterial color="#2a0f06" roughness={0.3} clearcoat={1} /></mesh>
    default: return <mesh scale={[1, 0.9, 1]}><icosahedronGeometry args={[0.11, 3]} /><meshPhysicalMaterial color="#d49a55" roughness={0.5} clearcoat={0.3} /></mesh>
  }
}

function Pieces({ kind, on }) {
  const ref = useRef()
  useFrame((_, dt) => ref.current.scale.setScalar(damp(ref.current.scale.x, on ? 1 : 0.001, 8, dt)))
  return (
    <group ref={ref} scale={on ? 1 : 0.001}>
      {SPOTS.map(([x, z, r], i) => <group key={i} position={[x, 0.04, z]} rotation={[r, r * 2, 0]}><Piece kind={kind} /></group>)}
      {kind === 'dal' && <mesh position-y={0.03} rotation-x={-Math.PI / 2}><torusGeometry args={[0.35, 0.05, 12, 64]} /><meshPhysicalMaterial color="#fff6e6" roughness={0.2} clearcoat={1} /></mesh>}
    </group>
  )
}

function Katori({ color, position, scale, children }) {
  const lathe = useMemo(() => new THREE.LatheGeometry(PROFILE, 72), [])
  useDispose(lathe)
  return (
    <group position={position} scale={scale}>
      <mesh geometry={lathe}>{steel}</mesh>
      <mesh position-y={0.12} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.13, 72]} />
        {color}
      </mesh>
      <group position-y={0.12}>{children}</group>
    </group>
  )
}

function Curry({ curry }) {
  const mat = useRef()
  const target = useMemo(() => new THREE.Color(), [])
  const c = curries.find((x) => x.id === curry)
  useFrame((_, dt) => { target.set(c.color); mat.current.color.lerp(target, 1 - Math.exp(-6 * dt)) })
  return (
    <Katori position={[1.35, 0.42, -0.45]} scale={0.78} color={<meshPhysicalMaterial ref={mat} color={c.color} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />}>
      {curries.map((k) => <Pieces key={k.id} kind={k.id} on={k.id === curry} />)}
      <mesh position={[0.25, 0.05, -0.2]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[0.16, 0.1, 1]}><circleGeometry args={[1, 24]} /><meshPhysicalMaterial color="#3f9a34" side={THREE.DoubleSide} /></mesh>
    </Katori>
  )
}

/** Amritsari = one big puffy kulcha; Tawa = two flatter, butter-toasted ones. Flips over when switched. */
function KulchaOnPlate({ kulcha }) {
  const flip = useRef()
  const turns = useRef(0)
  const tex = useKulchaTexture()
  const puffy = useMemo(() => kulchaGeometry(0.16), [])
  const flat = useMemo(() => kulchaGeometry(0.07, 0.03), [])
  useDispose(puffy, flat)
  useEffect(() => { turns.current += 1 }, [kulcha])
  useFrame((_, dt) => {
    const f = flip.current
    f.rotation.z = damp(f.rotation.z, turns.current * Math.PI * 2, 5, dt)
    // hop up while it turns over, land back on the thali
    const rem = turns.current * Math.PI * 2 - f.rotation.z
    f.position.y = 0.14 + Math.sin(Math.min(Math.max(rem, 0), Math.PI * 2) / 2) * 0.9
  })
  return (
    <group position={[-0.75, 0, 0.25]}>
      <group ref={flip}>
        {kulcha === 'amritsari' ? (
          <mesh geometry={puffy} scale={1.35}><meshPhysicalMaterial map={tex} roughness={0.5} clearcoat={0.4} /></mesh>
        ) : (
          <>
            <mesh geometry={flat} scale={0.95} position={[-0.25, 0, 0.3]}><meshPhysicalMaterial map={tex} color="#f0c88a" roughness={0.4} clearcoat={0.7} /></mesh>
            <mesh geometry={flat} scale={0.9} position={[0.35, 0.09, -0.35]} rotation-y={1.2}><meshPhysicalMaterial map={tex} color="#f0c88a" roughness={0.4} clearcoat={0.7} /></mesh>
          </>
        )}
      </group>
    </group>
  )
}

function Plate({ kulcha, curry }) {
  const group = useRef()
  const vw = useThree((s) => s.viewport.width)
  useFrame((state, dt) => {
    const g = group.current
    g.rotation.y = damp(g.rotation.y, Math.sin(state.clock.elapsedTime * 0.25) * 0.35 + state.pointer.x * 0.35, 3, dt)
    g.rotation.x = damp(g.rotation.x, 0.62 - state.pointer.y * 0.12, 3, dt)
  })
  return (
    <group ref={group} scale={vw < 6 ? 0.75 : 1}>
      <mesh><cylinderGeometry args={[2.7, 2.6, 0.12, 96]} />{brass}</mesh>
      <mesh position-y={0.07} rotation-x={Math.PI / 2}><torusGeometry args={[2.62, 0.08, 20, 128]} />{brass}</mesh>
      <KulchaOnPlate kulcha={kulcha} />
      <Curry curry={curry} />
      {/* laccha onion and green chutney */}
      <Katori position={[1.55, 0.2, 1.15]} scale={0.42} color={<meshPhysicalMaterial color="#f3e3ec" roughness={0.4} />}>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[(i % 2 - 0.5) * 0.6, 0.06, (i > 1 ? 0.3 : -0.3)]} rotation-x={Math.PI / 2 + i * 0.2}><torusGeometry args={[0.32, 0.05, 10, 40]} /><meshPhysicalMaterial color="#a83c78" roughness={0.3} clearcoat={1} /></mesh>)}
      </Katori>
      <Katori position={[0.35, 0.2, 1.85]} scale={0.36} color={<meshPhysicalMaterial color="#3f8f2a" roughness={0.25} clearcoat={1} />} />
    </group>
  )
}

export default function MealScene({ kulcha, curry, running = true }) {
  return (
    <Canvas frameloop={running ? 'always' : 'demand'} eventSource={document.documentElement} eventPrefix="client" dpr={[1, 1.5]} camera={{ position: [0, 0.4, 7.4], fov: 38 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 6, 4]} intensity={2} color="#ffe6c0" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 5]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" color="#ffb347" intensity={2.5} position={[4, -2, -4]} scale={4} />
      </Environment>
      <Plate kulcha={kulcha} curry={curry} />
      <ContactShadows frames={1} position={[0, -1.7, 0]} opacity={0.4} scale={10} blur={2.6} far={4} resolution={256} />
    </Canvas>
  )
}
