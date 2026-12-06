import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { MotionValue } from 'framer-motion'

/*
 * Padel-Court nach Regelwerk, 1 Einheit = 1 m.
 * x: Längsachse (-10 … 10, Netz bei 0), z: Breite (-5 … 5), y: Höhe.
 * Aufschlaglinien 6,95 m vom Netz, Mittellinie bis 20 cm über die Aufschlaglinie hinaus.
 * Rückwände 3 m Glas + 1 m Gitter, Seiten je 4 m Glas (3 m und 2 m hoch, abgestuft), Mitte Gitter mit Türöffnungen am Netz.
 */

const NAVY = '#0B1222'
const TURF = '#1d4fd8'
const LIME = '#A3E635'

/* ---------- Texturen aus Canvas, nichts wird nachgeladen ---------- */

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function useTextures() {
  return useMemo(() => {
    const mesh = canvasTexture(64, 64, (c) => {
      c.clearRect(0, 0, 64, 64)
      c.strokeStyle = '#ffffff'
      c.lineWidth = 6
      c.strokeRect(0, 0, 64, 64)
    })
    mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping

    const turf = canvasTexture(256, 256, (c) => {
      c.fillStyle = TURF
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 2600; i++) {
        const v = Math.random()
        c.fillStyle = v > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,30,.12)'
        c.fillRect(Math.random() * 256, Math.random() * 256, 1.4, 1.4)
      }
    })
    turf.wrapS = turf.wrapT = THREE.RepeatWrapping
    turf.repeat.set(10, 5)

    const glow = canvasTexture(4, 128, (c) => {
      const g = c.createLinearGradient(0, 128, 0, 0)
      g.addColorStop(0, 'rgba(163,230,53,.85)')
      g.addColorStop(0.25, 'rgba(163,230,53,.25)')
      g.addColorStop(1, 'rgba(163,230,53,0)')
      c.fillStyle = g
      c.fillRect(0, 0, 4, 128)
    })
    return { mesh, turf, glow }
  }, [])
}

/* ---------- Bauteile ---------- */

function Line({ x, z, w, d }: { x: number; z: number; w: number; d: number }) {
  return (
    <mesh position={[x, 0.004, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color="#f5f7ff" roughness={0.8} />
    </mesh>
  )
}

function Glass({ pos, size, rotY = 0 }: { pos: [number, number, number]; size: [number, number]; rotY?: number }) {
  return (
    <group position={pos} rotation-y={rotY}>
      <mesh renderOrder={2}>
        <planeGeometry args={size} />
        <meshStandardMaterial color="#cfe6ff" transparent opacity={0.1} roughness={0.05} metalness={0.2} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Oberkante des Glases fängt das Licht */}
      <mesh position={[0, size[1] / 2, 0]}>
        <boxGeometry args={[size[0], 0.025, 0.025]} />
        <meshBasicMaterial color="#9fb7d9" transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

function Mesh({ pos, size, rotY = 0, tex }: { pos: [number, number, number]; size: [number, number]; rotY?: number; tex: THREE.Texture }) {
  const t = useMemo(() => {
    const c = tex.clone()
    c.needsUpdate = true
    c.repeat.set(size[0] / 0.12, size[1] / 0.12)
    return c
  }, [tex, size])
  return (
    <mesh position={pos} rotation-y={rotY}>
      <planeGeometry args={size} />
      <meshBasicMaterial color="#05070d" alphaMap={t} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
}

function Post({ x, z, h }: { x: number; z: number; h: number }) {
  return (
    <mesh position={[x, h / 2, z]}>
      <boxGeometry args={[0.07, h, 0.07]} />
      <meshStandardMaterial color="#0a0d14" roughness={0.6} metalness={0.4} />
    </mesh>
  )
}

/** LED-Leiste am Fuß der Glaswand mit weichem Schein nach oben. */
function Led({ pos, len, rotY = 0, glow }: { pos: [number, number, number]; len: number; rotY?: number; glow: THREE.Texture }) {
  return (
    <group position={pos} rotation-y={rotY}>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[len, 0.04, 0.04]} />
        <meshBasicMaterial color={LIME} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <planeGeometry args={[len, 0.9]} />
        <meshBasicMaterial map={glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Court({ tex }: { tex: ReturnType<typeof useTextures> }) {
  const sides = [-5, 5]
  const ends = [-10, 10]
  const netTex = useMemo(() => {
    const c = tex.mesh.clone()
    c.needsUpdate = true
    c.repeat.set(10 / 0.045, 0.88 / 0.045)
    return c
  }, [tex.mesh])
  return (
    <group>
      {/* Boden der Halle und Spielfläche */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        <planeGeometry args={[80, 60]} />
        <meshStandardMaterial color="#0d1424" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial map={tex.turf} roughness={0.95} />
      </mesh>

      {/* Linien: nur Aufschlaglinien und Mittellinie */}
      <Line x={-6.95} z={0} w={0.05} d={10} />
      <Line x={6.95} z={0} w={0.05} d={10} />
      <Line x={0} z={0} w={14.3} d={0.05} />

      {/* Netz */}
      <mesh position={[0, 0.44, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[10, 0.88]} />
        <meshBasicMaterial color="#05070d" alphaMap={netTex} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.885, 0]}>
        <boxGeometry args={[0.03, 0.06, 10]} />
        <meshStandardMaterial color="#f5f7ff" />
      </mesh>
      {sides.map((z) => <Post key={z} x={0} z={z * 1.012} h={0.92} />)}

      {/* Rückwände: 3 m Glas, darüber 1 m Gitter */}
      {ends.map((x) => (
        <group key={x}>
          <Glass pos={[x, 1.5, 0]} size={[10, 3]} rotY={Math.PI / 2} />
          <Mesh pos={[x, 3.5, 0]} size={[10, 1]} rotY={Math.PI / 2} tex={tex.mesh} />
          {[-5, -3, -1, 1, 3, 5].map((z) => <Post key={z} x={x} z={z} h={4} />)}
          <Led pos={[x * 1.003, 0, 0]} len={10} rotY={Math.PI / 2} glow={tex.glow} />
        </group>
      ))}

      {/* Seitenwände */}
      {sides.map((z) => (
        <group key={z}>
          {ends.map((x) => {
            const s = Math.sign(x)
            return (
              <group key={x}>
                <Glass pos={[x - s * 1, 1.5, z]} size={[2, 3]} />
                <Glass pos={[x - s * 3, 1, z]} size={[2, 2]} />
                <Post x={x - s * 2} z={z} h={3} />
                <Post x={x - s * 4} z={z} h={3} />
                <Led pos={[x - s * 2, 0, z * 1.003]} len={4} glow={tex.glow} />
              </group>
            )
          })}
          {/* Gitter in der Mitte, Türöffnungen beidseits des Netzes */}
          <Mesh pos={[-3.8, 1.5, z]} size={[4.4, 3]} tex={tex.mesh} />
          <Mesh pos={[3.8, 1.5, z]} size={[4.4, 3]} tex={tex.mesh} />
          <Mesh pos={[0, 2.5, z]} size={[3.2, 1]} tex={tex.mesh} />
          <Mesh pos={[0, 1, z]} size={[0.6, 2]} tex={tex.mesh} />
          {[-1.6, -0.3, 0.3, 1.6].map((x) => <Post key={x} x={x} z={z} h={3} />)}
        </group>
      ))}
    </group>
  )
}

/* ---------- Ballwechsel ---------- */

type V3 = [number, number, number]
/** Stationen des Ballwechsels: Schlag, Aufsprung, Glaswand. h = Bogenhöhe über der Verbindungslinie. */
const RALLY: { p: V3; h: number }[] = [
  { p: [-8.4, 1.0, -2.2], h: 0 },
  { p: [6.1, 0.11, 1.6], h: 2.3 },
  { p: [9.88, 1.55, 2.7], h: 0.5 },
  { p: [8.2, 0.95, 2.1], h: 0.35 },
  { p: [-5.4, 0.11, -2.6], h: 3.1 },
  { p: [-9.88, 1.3, -3.4], h: 0.55 },
  { p: [-8.0, 1.05, -3.0], h: 0.3 },
  { p: [5.2, 0.11, -0.8], h: 2.0 },
  { p: [8.9, 1.1, 0.4], h: 0.9 },
  { p: [-8.4, 1.0, -2.2], h: 2.2 },
]
const SPEED = 10.5

function useRally() {
  return useMemo(() => {
    const segs = RALLY.slice(1).map((s, i) => {
      const a = RALLY[i].p
      const len = Math.hypot(s.p[0] - a[0], s.p[2] - a[2]) + Math.abs(s.p[1] - a[1])
      return { a, b: s.p, h: s.h, dur: Math.max(0.28, len / SPEED) }
    })
    const total = segs.reduce((n, s) => n + s.dur, 0)
    /** Ballposition zur Zeit t – rein rechnerisch, damit der Schweif auch bei wenigen Bildern pro Sekunde glatt bleibt. */
    const at = (time: number, out: THREE.Vector3) => {
      let t = ((time % total) + total) % total
      let s = segs[0]
      for (const seg of segs) {
        if (t <= seg.dur) { s = seg; break }
        t -= seg.dur
      }
      const k = Math.min(1, t / s.dur)
      return out.set(
        s.a[0] + (s.b[0] - s.a[0]) * k,
        s.a[1] + (s.b[1] - s.a[1]) * k + 4 * s.h * k * (1 - k),
        s.a[2] + (s.b[2] - s.a[2]) * k,
      )
    }
    return at
  }, [])
}

const TAIL = 26
const TAIL_STEP = 0.011

function Ball() {
  const at = useRally()
  const ball = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const tail = useRef<THREE.InstancedMesh>(null)
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3() }), [])
  useFrame(({ clock }) => {
    const time = clock.getElapsedTime()
    const { x, y, z } = at(time, tmp.v)
    ball.current?.position.set(x, y, z)
    if (ball.current) ball.current.rotation.x += 0.25
    if (shadow.current) {
      shadow.current.position.set(x, 0.01, z)
      const f = Math.max(0.25, 1 - y / 4)
      shadow.current.scale.setScalar(f)
      ;(shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * f
    }
    if (tail.current) {
      for (let i = 0; i < TAIL; i++) {
        at(time - (i + 1) * TAIL_STEP, tmp.v)
        const f = 1 - i / TAIL
        tmp.s.setScalar(f * f * 0.9)
        tmp.m.compose(tmp.v, tmp.q, tmp.s)
        tail.current.setMatrixAt(i, tmp.m)
      }
      tail.current.instanceMatrix.needsUpdate = true
    }
  })
  return (
    <>
      <mesh ref={ball}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color="#dcf542" emissive="#b7e636" emissiveIntensity={0.55} roughness={0.7} />
      </mesh>
      {/* Schweif: kleiner werdende Leuchtpunkte entlang der berechneten Flugbahn */}
      <instancedMesh ref={tail} args={[undefined, undefined, TAIL]} frustumCulled={false}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color={LIME} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.16, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.5} depthWrite={false} />
      </mesh>
    </>
  )
}

/* ---------- Kamera: folgt dem Scroll und leicht der Maus ---------- */

type Key = { p: V3; t: V3 }
const WIDE: Key[] = [
  { p: [-15.5, 7.2, 13.5], t: [-2.4, 0.2, 1.8] },
  { p: [0, 24, 3.2], t: [0, 0, 0.3] },
  { p: [13.7, 1.45, 3.4], t: [2.5, 1.0, -0.4] },
]
const TALL: Key[] = [
  { p: [-18, 11, 15], t: [0, 0, 0] },
  { p: [-24, 30, 0.01], t: [0, 0, 0] },
  { p: [13.9, 1.5, 2.2], t: [3, 1.0, 0] },
]
const ease = (x: number) => x * x * (3 - 2 * x)
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

function Rig({ progress }: { progress: MotionValue<number> }) {
  const { camera, size, pointer } = useThree()
  const look = useRef(new THREE.Vector3())
  const cur = useRef(new THREE.Vector3())
  const first = useRef(true)
  useFrame(({ clock }, dt) => {
    const keys = size.width / size.height < 1 ? TALL : WIDE
    const p = Math.min(1, Math.max(0, progress.get()))
    const seg = p < 0.5 ? 0 : 1
    const k = ease(seg === 0 ? p / 0.5 : (p - 0.5) / 0.5)
    const pos = mix(keys[seg].p, keys[seg + 1].p, k)
    const tgt = mix(keys[seg].t, keys[seg + 1].t, k)
    // sanftes Kreisen am Anfang, Maus-Parallaxe überall
    const idle = (1 - Math.min(1, p * 3)) * 0.9
    const time = clock.getElapsedTime()
    pos[0] += Math.sin(time * 0.25) * idle + pointer.x * 0.8
    pos[1] += pointer.y * 0.5
    pos[2] += Math.cos(time * 0.25) * idle * 0.6
    const target = new THREE.Vector3(...pos)
    if (first.current) { cur.current.copy(target); look.current.set(...tgt); first.current = false }
    const a = 1 - Math.pow(0.0015, dt)
    cur.current.lerp(target, a)
    look.current.lerp(new THREE.Vector3(...tgt), a)
    camera.position.copy(cur.current)
    camera.lookAt(look.current)
  })
  return null
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} color="#9fb4ff" />
      <directionalLight position={[4, 14, 6]} intensity={1.6} color="#ffffff" />
      <pointLight position={[-6, 6, 0]} intensity={60} distance={18} color="#dfe8ff" />
      <pointLight position={[6, 6, 0]} intensity={60} distance={18} color="#dfe8ff" />
      <pointLight position={[0, 3, -9]} intensity={25} distance={14} color={LIME} />
    </>
  )
}

function Scene({ progress }: { progress: MotionValue<number> }) {
  const tex = useTextures()
  return (
    <>
      <color attach="background" args={[NAVY]} />
      <fog attach="fog" args={[NAVY, 22, 55]} />
      <Lights />
      <Court tex={tex} />
      <Ball />
      <Rig progress={progress} />
    </>
  )
}

export default function Court3D({ progress, active }: { progress: MotionValue<number>; active: boolean }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 38, near: 0.1, far: 120, position: [-15.5, 7.2, 13.5] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden
    >
      <Scene progress={progress} />
    </Canvas>
  )
}
