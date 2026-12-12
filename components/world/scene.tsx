"use client"

import { useMemo, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Environment, Lightformer } from "@react-three/drei"
import * as THREE from "three"
import { world } from "./store"

const SIGNAL = "#FF7A45"
const PAPER = "#F4F0EA"

// Where the knot sits for each section. x is in "wide screen" units and is
// scaled down on narrow viewports; warm (0..1) is how much signal-orange
// light it throws.
type Pose = { x: number; y: number; z: number; s: number; warm: number; cam: number }
const POSES: Pose[] = [
  { x: 3.0, y: 0.55, z: -0.5, s: 1.3, warm: 0.0, cam: 7 }, // home
  { x: 3.3, y: 0.0, z: -1.5, s: 0.95, warm: 0.15, cam: 7 }, // about: text left, knot right
  { x: 4.6, y: -0.6, z: -3.5, s: 0.85, warm: 0.3, cam: 7 }, // services: full-width rows, knot peeks from the edge
  { x: -4.8, y: 0.3, z: -3.5, s: 0.85, warm: 0.2, cam: 7 }, // process
  { x: 0.0, y: 0.7, z: -11, s: 1.0, warm: 0.5, cam: 7 }, // projects: recedes behind the ring
  { x: 4.7, y: 0.0, z: -3.5, s: 0.9, warm: 0.2, cam: 7 }, // skills
  { x: -4.7, y: 0.2, z: -3.5, s: 0.85, warm: 0.3, cam: 7 }, // writing
  { x: 0.0, y: 0.4, z: -5.5, s: 1.6, warm: 1.0, cam: 6.8 }, // contact: behind the form, glowing
]

const smooth = (t: number) => t * t * (3 - 2 * t)

const pose = { x: 0, y: 0, z: 0, s: 1, warm: 0, cam: 7 }
function samplePose(stage: number) {
  const max = POSES.length - 1
  const s = Math.min(Math.max(stage, 0), max)
  const i = Math.min(Math.floor(s), max - 1)
  const t = smooth(s - i)
  const a = POSES[i]
  const b = POSES[i + 1]
  pose.x = a.x + (b.x - a.x) * t
  pose.y = a.y + (b.y - a.y) * t
  pose.z = a.z + (b.z - a.z) * t
  pose.s = a.s + (b.s - a.s) * t
  pose.warm = a.warm + (b.warm - a.warm) * t
  pose.cam = a.cam + (b.cam - a.cam) * t
  return pose
}

function Knot() {
  const group = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const ringA = useRef<THREE.Mesh>(null)
  const ringB = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  const material = useRef<THREE.MeshPhysicalMaterial>(null)
  const { viewport } = useThree()
  const spin = useRef(0)
  const emissive = useMemo(() => new THREE.Color(SIGNAL), [])

  useFrame((_, delta) => {
    const g = group.current
    const m = mesh.current
    if (!g || !m) return
    const dt = Math.min(delta, 0.05)
    const p = samplePose(world.stage)

    // Narrow screens: pull the knot behind the text instead of beside it.
    const narrow = viewport.width < 7
    const xScale = narrow ? 0.25 : Math.min(Math.max(viewport.width / 11, 0.5), 1)
    const tx = p.x * xScale
    const ty = p.y + (narrow ? 1.1 : 0)
    const ts = p.s * (narrow ? 0.7 : 1) * (1 + world.boost * 0.12)
    const tz = p.z - (narrow ? 1.5 : 0)

    const lambda = world.reduced ? 60 : 3.2
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, lambda, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, lambda, dt)
    g.position.z = THREE.MathUtils.damp(g.position.z, tz, lambda, dt)
    const s = THREE.MathUtils.damp(g.scale.x, ts, lambda, dt)
    g.scale.setScalar(s)

    if (!world.reduced) spin.current += dt * (0.14 + world.boost * 1.1)
    m.rotation.y = spin.current + world.pointerX * 0.5
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, world.pointerY * 0.35 + world.progress * 2.2, 3, dt)
    m.rotation.z = world.progress * Math.PI * 2

    if (ringA.current) ringA.current.rotation.set(1.2, spin.current * 0.6, 0.3)
    if (ringB.current) ringB.current.rotation.set(0.4, -spin.current * 0.4, 1.1)

    if (light.current) light.current.intensity = THREE.MathUtils.damp(light.current.intensity, 2 + p.warm * 40, 3, dt)
    if (material.current) {
      material.current.emissive.copy(emissive)
      material.current.emissiveIntensity = THREE.MathUtils.damp(
        material.current.emissiveIntensity,
        p.warm * 0.22 + world.boost * 0.15,
        3,
        dt
      )
    }
    world.boost = Math.max(0, world.boost - dt * 1.4)
  })

  return (
    <group ref={group}>
      <mesh ref={mesh}>
        <torusKnotGeometry args={[1, 0.34, 320, 56, 2, 3]} />
        <meshPhysicalMaterial
          ref={material}
          color="#161616"
          metalness={1}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.1}
          iridescence={0.6}
          iridescenceIOR={1.5}
          envMapIntensity={1.35}
        />
      </mesh>
      {[ringA, ringB].map((ref, i) => (
        <mesh key={i} ref={ref} scale={i === 0 ? 1.9 : 2.35}>
          <torusGeometry args={[1, 0.0035, 8, 180]} />
          <meshBasicMaterial color={PAPER} transparent opacity={i === 0 ? 0.28 : 0.14} />
        </mesh>
      ))}
      <pointLight ref={light} color={SIGNAL} position={[0, 0, 3]} distance={14} intensity={2} />
    </group>
  )
}

function Dust({ count = 520 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 26
      arr[i * 3 + 1] = (Math.random() - 0.5) * 18
      arr[i * 3 + 2] = (Math.random() - 0.5) * 26 - 4
    }
    return arr
  }, [count])

  useFrame((_, delta) => {
    const p = ref.current
    if (!p) return
    if (!world.reduced) p.rotation.y += Math.min(delta, 0.05) * 0.02
    p.position.y = THREE.MathUtils.damp(p.position.y, world.progress * 5, 2, Math.min(delta, 0.05))
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={PAPER}
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  )
}

// Moves the camera with the pointer and with the section's camera distance.
function Rig() {
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05)
    const p = samplePose(world.stage)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, world.pointerX * 0.45, 2.5, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, world.pointerY * 0.3, 2.5, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, p.cam, 2.5, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 38 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <fog attach="fog" args={["#101010", 9, 26]} />
      <ambientLight intensity={0.15} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} color={PAPER} position={[-5, 3, -4]} scale={[8, 1.2, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={3} color={SIGNAL} position={[5, -1, 2]} scale={[6, 1, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="rect" intensity={2} color={PAPER} position={[0, 6, 2]} scale={[10, 1, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="ring" intensity={2} color={SIGNAL} position={[0, 0, -6]} scale={6} />
      </Environment>
      <Knot />
      <Dust />
      <Rig />
    </Canvas>
  )
}


