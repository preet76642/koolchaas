// Interactive dotted globe with the Koolchaas cities, pulsing markers and animated arcs between them.
// Drag to spin; it also turns slowly on its own. `active` pauses rendering while off screen.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Float } from '@react-three/drei'
import { mesh } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'

const R = 2
const PINK = '#e6295c'

/** Latitude / longitude to a point on the sphere. */
function toVec(lat, lon, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180
  const th = ((lon + 180) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th))
}

function Dots() {
  const geo = useMemo(() => {
    const n = 2800
    const pos = new Float32Array(n * 3)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const t = golden * i
      pos.set([Math.cos(t) * r * R, y * R, Math.sin(t) * r * R], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.018} color="#2c1503" transparent opacity={0.22} sizeAttenuation />
    </points>
  )
}

/** Turns GeoJSON line coordinates ([lon, lat] pairs) into line segments on the sphere. */
function linesToGeometry(multiLine, r) {
  const pts = []
  for (const line of multiLine.coordinates) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = toVec(line[i][1], line[i][0], r), b = toVec(line[i + 1][1], line[i + 1][0], r)
      pts.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  return g
}

/** Coastlines (where a country meets the sea) and country borders from Natural Earth 1:110m. */
function WorldMap() {
  const { coast, borders } = useMemo(() => ({
    coast: linesToGeometry(mesh(world, world.objects.countries, (a, b) => a === b), R * 1.004),
    borders: linesToGeometry(mesh(world, world.objects.countries, (a, b) => a !== b), R * 1.004),
  }), [])
  return (
    <>
      <lineSegments geometry={coast}>
        <lineBasicMaterial color="#7a5a3a" transparent opacity={0.38} />
      </lineSegments>
      <lineSegments geometry={borders}>
        <lineBasicMaterial color="#7a5a3a" transparent opacity={0.12} />
      </lineSegments>
    </>
  )
}

/** Map grid: parallels every 20° and meridians every 20°, drawn just above the surface. */
function Graticule() {
  const geo = useMemo(() => {
    const pts = []
    const seg = (a, b) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z)
    const r = R * 1.002
    for (let lat = -80; lat <= 80; lat += 20) {
      for (let lon = -180; lon < 180; lon += 4) seg(toVec(lat, lon, r), toVec(lat, lon + 4, r))
    }
    for (let lon = -180; lon < 180; lon += 20) {
      for (let lat = -90; lat < 90; lat += 4) seg(toVec(lat, lon, r), toVec(lat + 4, lon, r))
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  const equator = useMemo(() => {
    const pts = []
    for (let lon = -180; lon <= 180; lon += 2) { const v = toVec(0, lon, R * 1.003); pts.push(v.x, v.y, v.z) }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  return (
    <>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color="#2c1503" transparent opacity={0.09} />
      </lineSegments>
      <line geometry={equator}>
        <lineBasicMaterial color={PINK} transparent opacity={0.45} />
      </line>
    </>
  )
}

function Marker({ lat, lon, delay }) {
  const ring = useRef()
  const p = useMemo(() => toVec(lat, lon, R * 1.005), [lat, lon])
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()), [p])
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime * 0.6 + delay) % 1
    ring.current.scale.setScalar(1 + t * 2.4)
    ring.current.material.opacity = 0.7 * (1 - t)
  })
  return (
    <group position={p} quaternion={q}>
      <mesh>
        <sphereGeometry args={[0.055, 24, 24]} />
        <meshBasicMaterial color={PINK} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.065, 0.078, 48]} />
        <meshBasicMaterial color={PINK} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

const SEGMENTS = 80
const RADIAL = 8
function Arc({ from, to, delay }) {
  const mesh = useRef()
  const geo = useMemo(() => {
    const a = toVec(...from), b = toVec(...to)
    const mid = a.clone().add(b).multiplyScalar(0.5)
    mid.normalize().multiplyScalar(R + Math.min(a.distanceTo(b) * 0.4, 0.75))
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), SEGMENTS, 0.012, RADIAL, false)
  }, [from, to])
  useFrame(({ clock }) => {
    // draw the arc out, hold, then retract from the start
    const t = (clock.elapsedTime * 0.3 + delay) % 2
    const per = RADIAL * 6
    const head = Math.min(t, 1), tail = Math.max(0, t - 1)
    const s = Math.floor(tail * SEGMENTS), e = Math.floor(head * SEGMENTS)
    mesh.current.geometry.setDrawRange(s * per, Math.max(0, e - s) * per)
  })
  return (
    <mesh ref={mesh} geometry={geo}>
      <meshBasicMaterial color={PINK} transparent opacity={0.9} />
    </mesh>
  )
}

function Earth({ cities }) {
  const pts = cities.map((c) => [c.lat, c.lon])
  return (
    // start turned so India faces the camera
    <group rotation={[0.35, Math.PI + 0.35, 0]}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#fff3d6" />
      </mesh>
      <Dots />
      <Graticule />
      <WorldMap />
      {cities.map((c, i) => <Marker key={c.city} lat={c.lat} lon={c.lon} delay={i * 0.33} />)}
      {pts.slice(1).map((p, i) => <Arc key={i} from={pts[0]} to={p} delay={i * 0.7} />)}
    </group>
  )
}

// on touch screens dragging the globe would trap the page scroll, so it only auto-rotates there
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

export default function Globe({ cities, active = true }) {
  return (
    <Canvas frameloop={active ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 6.4], fov: 40 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.6} />
      <directionalLight position={[-3, 3, 5]} intensity={1} />
      <Float speed={1} rotationIntensity={0} floatIntensity={0.4}>
        <Earth cities={cities} />
      </Float>
      <OrbitControls enableRotate={!TOUCH} enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} rotateSpeed={0.5} minPolarAngle={Math.PI * 0.3} maxPolarAngle={Math.PI * 0.7} />
    </Canvas>
  )
}
