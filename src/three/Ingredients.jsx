// A real kulcha (the brand's top-down photo on a soft, domed disc) floating with a butter cube,
// chana and an onion ring behind the "Our story" numbers. `active` pauses rendering while off screen.
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Float, RoundedBox } from '@react-three/drei'
import { KULCHA_TOP } from '../data'

const { damp } = THREE.MathUtils

/** A puffy, slightly irregular disc with the photo mapped on top. */
function Kulcha() {
  const tex = useMemo(() => {
    const t = new THREE.TextureLoader().setCrossOrigin('anonymous').load(KULCHA_TOP)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 48)
    const p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      // flatten into a bread, wobble the edge a little
      const a = Math.atan2(z, x)
      const wob = 1 + Math.sin(a * 5) * 0.015 + Math.sin(a * 11) * 0.01
      p.setXYZ(i, x * wob, y * 0.12, z * wob)
      // planar map from above, matching the circular photo (it fills ~94% of its square)
      uv.setXY(i, 0.5 + x * wob * 0.47, 0.5 - z * wob * 0.47)
    }
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial map={tex} roughness={0.55} clearcoat={0.35} clearcoatRoughness={0.4} />
    </mesh>
  )
}

function Scene() {
  const group = useRef()
  useFrame((state, dt) => {
    const g = group.current
    g.rotation.y = damp(g.rotation.y, state.pointer.x * 0.5, 3, dt)
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.3, 3, dt)
  })
  return (
    <group ref={group}>
      <Float speed={1.3} rotationIntensity={0.5} floatIntensity={0.8}>
        <group position={[0.4, 0.1, 0]} rotation={[0.95, 0, -0.25]} scale={1.9}><Kulcha /></group>
      </Float>
      <Float speed={2} rotationIntensity={1.2} floatIntensity={1.4}>
        <RoundedBox args={[1, 0.7, 1]} radius={0.12} smoothness={6} position={[-2.2, 1.4, 0.4]} rotation={[0.5, 0.6, 0.1]} scale={0.6}>
          <meshPhysicalMaterial color="#ffd95a" roughness={0.18} clearcoat={1} transmission={0.1} />
        </RoundedBox>
      </Float>
      <Float speed={1.7} rotationIntensity={1} floatIntensity={1.2}>
        <mesh position={[2.4, -1.5, 0.6]} scale={0.3}>
          <icosahedronGeometry args={[1, 3]} />
          <meshPhysicalMaterial color="#c9893f" roughness={0.5} clearcoat={0.3} />
        </mesh>
      </Float>
      <Float speed={2.4} rotationIntensity={1.5} floatIntensity={1.6}>
        <mesh position={[-1.7, -1.7, 0.8]} rotation={[0.4, 0.8, 0]} scale={0.42}>
          <torusGeometry args={[1, 0.16, 16, 48]} />
          <meshPhysicalMaterial color="#b0417a" roughness={0.3} clearcoat={1} />
        </mesh>
      </Float>
      <Float speed={1.9} rotationIntensity={1.4} floatIntensity={1.3}>
        <mesh position={[2.1, 1.8, -0.8]} rotation-z={0.9} scale={0.5}>
          <capsuleGeometry args={[0.16, 1.4, 8, 16]} />
          <meshPhysicalMaterial color="#2f8a2c" roughness={0.25} clearcoat={1} />
        </mesh>
      </Float>
    </group>
  )
}

export default function Ingredients({ active = true }) {
  return (
    <Canvas eventSource={document.documentElement} eventPrefix="client" frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 6]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="ring" color="#ffb347" intensity={2} position={[4, -2, -4]} scale={4} />
      </Environment>
      <Scene />
    </Canvas>
  )
}
