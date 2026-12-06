import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RACKET_PATH } from '../ui'
import type { Shape } from '../data'

/*
 * Padelschläger in 3D: Kopf aus dem gleichen Umriss wie die Grafik (SVG-Koordinaten 120 × 240),
 * ohne Saiten, mit gebohrter Schlagfläche, offenem Herz und Griff. 100 SVG-Einheiten = 1 Einheit.
 */

const S = 0.01

/** Wandelt den einfachen SVG-Pfad (M … C … Z) in eine three-Form um, y nach oben gespiegelt. */
function pathToShape(d: string) {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number)
  const shape = new THREE.Shape()
  shape.moveTo(n[0], -n[1])
  for (let i = 2; i + 5 < n.length; i += 6) shape.bezierCurveTo(n[i], -n[i + 1], n[i + 2], -n[i + 3], n[i + 4], -n[i + 5])
  return shape
}

function circle(x: number, y: number, r: number) {
  const h = new THREE.Path()
  h.absarc(x, -y, r, 0, Math.PI * 2, true)
  return h
}

/** Löcher wie in der Grafik, nur wo sie mit Rand in den Kopf passen. */
function holes(d: string) {
  const ctx = document.createElement('canvas').getContext('2d')!
  const p = new Path2D(d)
  const inside = (x: number, y: number) => ctx.isPointInPath(p, x, y)
  const out: [number, number][] = []
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 6; c++) {
      const x = 28 + c * 13 + (r % 2 ? 6.5 : 0)
      const y = 40 + r * 13
      const m = 9
      if (x > 20 && x < 100 && inside(x - m, y) && inside(x + m, y) && inside(x, y - m) && inside(x, y + m)) out.push([x, y])
    }
  return out
}

/** Schlagfläche: Farbe, Streifen und etwas Struktur – gezeichnet in SVG-Koordinaten. */
function faceTexture(color: string, accent: string) {
  const k = 4
  const cv = document.createElement('canvas')
  cv.width = 120 * k
  cv.height = 240 * k
  const c = cv.getContext('2d')!
  c.scale(k, k)
  c.fillStyle = color
  c.fillRect(0, 0, 120, 240)
  // feine Carbon-Struktur
  c.globalAlpha = 0.06
  c.fillStyle = '#000'
  for (let y = 0; y < 240; y += 2) for (let x = (y / 2) % 2; x < 120; x += 2) c.fillRect(x, y, 1, 1)
  c.globalAlpha = 1
  c.lineCap = 'butt'
  c.strokeStyle = accent
  c.globalAlpha = 0.9
  c.lineWidth = 9
  c.beginPath(); c.moveTo(-10, 120); c.lineTo(130, 40); c.stroke()
  c.globalAlpha = 0.6
  c.lineWidth = 2
  c.beginPath(); c.moveTo(-10, 136); c.lineTo(130, 56); c.stroke()
  c.globalAlpha = 1
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  // UV der Deckflächen = Formkoordinaten (x, -y) → auf 0…1 abbilden
  t.repeat.set(1 / 120, 1 / 240)
  t.offset.set(0, 1)
  return t
}

function useRacket(shape: Shape, color: string, accent: string) {
  return useMemo(() => {
    const d = RACKET_PATH[shape]
    const head = pathToShape(d)
    for (const [x, y] of holes(d)) head.holes.push(circle(x, y, 3))
    // offenes Herz zwischen Kopf und Hals
    const heart = new THREE.Path()
    heart.moveTo(54, -132); heart.lineTo(60, -143); heart.lineTo(66, -132); heart.quadraticCurveTo(60, -128, 54, -132)
    head.holes.push(heart)

    const bevel = { bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.6, bevelSegments: 4, curveSegments: 48 }
    const headGeo = new THREE.ExtrudeGeometry(head, { depth: 12, ...bevel })
    headGeo.translate(0, 0, -6)

    const neck = new THREE.Shape()
    neck.moveTo(48, -140); neck.lineTo(54, -170); neck.lineTo(66, -170); neck.lineTo(72, -140)
    neck.quadraticCurveTo(60, -152, 48, -140)
    const neckGeo = new THREE.ExtrudeGeometry(neck, { depth: 10, ...bevel, curveSegments: 16 })
    neckGeo.translate(0, 0, -5)

    const face = faceTexture(color, accent)
    const faceMat = new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.32, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.25 })
    const rimMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color).multiplyScalar(0.55), roughness: 0.4, metalness: 0.3, clearcoat: 0.5 })
    const neckMat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6 })
    return { headGeo, neckGeo, faceMat, rimMat, neckMat }
  }, [shape, color, accent])
}

function Racket({ shape, color, accent, drag }: { shape: Shape; color: string; accent: string; drag: React.RefObject<{ on: boolean; vx: number; vy: number; rx: number; ry: number }> }) {
  const g = useRacket(shape, color, accent)
  const group = useRef<THREE.Group>(null)
  const intro = useRef(0)
  useFrame(({ clock }, dt) => {
    const st = drag.current
    if (!group.current || !st) return
    intro.current = Math.min(1, intro.current + dt * 1.4)
    if (!st.on) {
      // ohne Ziehen: langsam weiterdrehen, Schwung klingt ab
      st.vy += (0.6 - st.vy) * Math.min(1, dt * 1.5)
      st.vx *= Math.pow(0.05, dt)
      st.rx += (0 - st.rx) * Math.min(1, dt * 1.2)
    }
    st.ry += st.vy * dt
    st.rx = THREE.MathUtils.clamp(st.rx + st.vx * dt, -0.9, 0.9)
    const e = 1 - Math.pow(1 - intro.current, 3)
    group.current.rotation.set(st.rx + Math.sin(clock.elapsedTime * 0.9) * 0.04, st.ry, -0.18 + (1 - e) * 0.6)
    group.current.position.y = -0.25 * (1 - e) + Math.sin(clock.elapsedTime * 1.3) * 0.03
    group.current.scale.setScalar(0.85 + 0.15 * e)
  })
  return (
    <group ref={group}>
      {/* Mittelpunkt des Schlägers auf den Ursprung legen */}
      <group scale={[S, S, S]} position={[-60 * S, 120 * S, 0]}>
        <mesh geometry={g.headGeo} material={[g.faceMat, g.rimMat]} />
        <mesh geometry={g.neckGeo} material={g.neckMat} />
        {/* Griff mit Overgrip-Wicklung und Kappe */}
        <mesh position={[60, -199, 0]}>
          <cylinderGeometry args={[8.2, 9, 62, 24]} />
          <meshStandardMaterial color="#0B1222" roughness={0.85} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[60, -174 - i * 6.4, 0]} rotation={[0.25, 0, Math.PI / 2 - 0.25]}>
            <torusGeometry args={[8.8, 0.45, 6, 28]} />
            <meshStandardMaterial color="#1a2438" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[60, -231, 0]}>
          <cylinderGeometry args={[10, 9.5, 4, 24]} />
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>
        {/* Handschlaufe */}
        <mesh position={[60, -233, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[7, 0.8, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#0B1222" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

export default function Racket3D({ shape, color, accent }: { shape: Shape; color: string; accent: string }) {
  const drag = useRef({ on: false, vx: 0, vy: 0.6, rx: 0, ry: -0.5 })
  const last = useRef<{ x: number; y: number; t: number } | null>(null)
  return (
    <Canvas
      className="!absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      dpr={[1, 2]}
      camera={{ fov: 30, position: [0, -0.05, 5.8] }}
      gl={{ antialias: true, alpha: true }}
      onPointerDown={(e) => {
        drag.current.on = true
        last.current = { x: e.clientX, y: e.clientY, t: performance.now() }
        ;(e.target as Element).setPointerCapture?.(e.pointerId)
      }}
      onPointerMove={(e) => {
        const l = last.current
        if (!drag.current.on || !l) return
        const now = performance.now()
        const dt = Math.max(8, now - l.t) / 1000
        const dx = e.clientX - l.x
        const dy = e.clientY - l.y
        drag.current.ry += dx * 0.012
        drag.current.rx = THREE.MathUtils.clamp(drag.current.rx + dy * 0.008, -0.9, 0.9)
        drag.current.vy = (dx * 0.012) / dt
        drag.current.vx = 0
        last.current = { x: e.clientX, y: e.clientY, t: now }
      }}
      onPointerUp={() => { drag.current.on = false; last.current = null }}
      onPointerLeave={() => { drag.current.on = false; last.current = null }}
      aria-hidden
    >
      <ambientLight intensity={0.9} color="#c7d4ff" />
      <directionalLight position={[2.5, 3, 4]} intensity={3} />
      <directionalLight position={[-2, 0.5, 5]} intensity={1.2} color="#dfe8ff" />
      <directionalLight position={[-3, 1, -3]} intensity={1.6} color="#A3E635" />
      <pointLight position={[-2, -1.5, 2.5]} intensity={8} color="#9fb4ff" />
      <Racket shape={shape} color={color} accent={accent} drag={drag} />
      <mesh position={[0, -1.55, -0.4]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.9, 48]} />
        <meshBasicMaterial color="#000" transparent opacity={0.28} depthWrite={false} />
      </mesh>
    </Canvas>
  )
}
