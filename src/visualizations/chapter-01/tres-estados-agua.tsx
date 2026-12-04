import { Line, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Euler, Quaternion, Vector3 } from 'three'
import type { Group } from 'three'
import { useLocale } from '../../i18n/useLocale.ts'
import { MoleculeLegend, SceneLegend } from '../molecule-legend.tsx'

const PAPER_SUNK = '#f1ebdf'
const O_COLOR = '#2f6f52'
const H_COLOR = '#e8e0d2'
const O_RADIUS = 0.15
const H_RADIUS = 0.085
const BOND = 0.32
const HOH_HALF = ((104.5 * Math.PI) / 180) / 2
const HX = Math.sin(HOH_HALF) * BOND
const HZ = Math.cos(HOH_HALF) * BOND

function H2OMolecule() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[O_RADIUS, 16, 14]} />
        <meshStandardMaterial color={O_COLOR} metalness={0.04} roughness={0.58} />
      </mesh>
      <mesh position={[HX, 0, HZ]}>
        <sphereGeometry args={[H_RADIUS, 12, 10]} />
        <meshStandardMaterial color={H_COLOR} metalness={0} roughness={0.5} />
      </mesh>
      <mesh position={[-HX, 0, HZ]}>
        <sphereGeometry args={[H_RADIUS, 12, 10]} />
        <meshStandardMaterial color={H_COLOR} metalness={0} roughness={0.5} />
      </mesh>
    </group>
  )
}

function PanelLights() {
  return (
    <>
      <color attach="background" args={[PAPER_SUNK]} />
      <hemisphereLight args={['#f7f3ea', '#8a8074', 0.95]} />
      <directionalLight color="#fff6ea" intensity={1.15} position={[4.5, 6, 3]} />
    </>
  )
}

function StatePanel({
  label,
  camera,
  className,
  children,
}: {
  label: string
  camera: [number, number, number]
  className?: string
  children: ReactNode
}) {
  return (
    <div className={['relative min-h-0 min-w-0', className].filter(Boolean).join(' ')}>
      <Canvas
        className="absolute inset-0 touch-none"
        camera={{ fov: 40, near: 0.1, far: 80, position: camera }}
        dpr={[1, 1.75]}
        flat
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <PanelLights />
        {children}
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          maxDistance={11}
          minDistance={3}
        />
      </Canvas>
      <p className="pointer-events-none absolute inset-x-0 top-3 z-10 text-center text-xs font-semibold tracking-[0.16em] text-muted uppercase">
        {label}
      </p>
    </div>
  )
}

const ICE_RING_RADIUS = 0.88
const ICE_LAYER_HEIGHT = 0.72
const ICE_GUIDE_COLOR = '#8a8074'

type IcePose = {
  x: number
  y: number
  z: number
  qx: number
  qy: number
  qz: number
  qw: number
}

function buildIcePoses(): IcePose[] {
  const poses: IcePose[] = []
  const quaternion = new Quaternion()
  const euler = new Euler()
  euler.set(-0.48, 0, 0)
  quaternion.setFromEuler(euler)

  for (let layer = 0; layer < 2; layer++) {
    const y = (layer - 0.5) * ICE_LAYER_HEIGHT
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      poses.push({
        x: Math.cos(angle) * ICE_RING_RADIUS,
        y,
        z: Math.sin(angle) * ICE_RING_RADIUS,
        qx: quaternion.x,
        qy: quaternion.y,
        qz: quaternion.z,
        qw: quaternion.w,
      })
    }
  }

  return poses
}

const ICE_POSES = buildIcePoses()

function hexagonPoints(y: number): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = []
  for (let i = 0; i <= 6; i++) {
    const angle = (i % 6) * (Math.PI / 3)
    points.push([Math.cos(angle) * ICE_RING_RADIUS, y, Math.sin(angle) * ICE_RING_RADIUS])
  }
  return points
}

function IceHexagonGuides() {
  return (
    <group>
      {[-0.5, 0.5].map((layer) => (
        <Line
          key={layer}
          dashed
          dashSize={0.1}
          depthWrite={false}
          gapSize={0.08}
          color={ICE_GUIDE_COLOR}
          lineWidth={1.6}
          opacity={0.6}
          points={hexagonPoints(layer * ICE_LAYER_HEIGHT)}
          transparent
        />
      ))}
    </group>
  )
}

function IceLattice() {
  const groups = useRef<Array<Group | null>>(Array.from({ length: ICE_POSES.length }, () => null))
  const wobble = useRef(new Quaternion())
  const rest = useRef(new Quaternion())
  const axis = useRef(new Vector3())

  useFrame((state) => {
    const time = state.clock.elapsedTime
    for (let i = 0; i < ICE_POSES.length; i++) {
      const group = groups.current[i]
      const pose = ICE_POSES[i]
      if (!group || !pose) continue
      const phase = i * 1.37
      group.position.set(
        pose.x + Math.sin(time * 7.2 + phase) * 0.028,
        pose.y + Math.cos(time * 6.4 + phase) * 0.022,
        pose.z + Math.sin(time * 5.6 + phase * 0.7) * 0.028,
      )
      rest.current.set(pose.qx, pose.qy, pose.qz, pose.qw)
      axis.current.set(Math.sin(phase), 1, Math.cos(phase)).normalize()
      wobble.current.setFromAxisAngle(axis.current, Math.sin(time * 6.1 + phase) * 0.06)
      group.quaternion.copy(rest.current).multiply(wobble.current)
    }
  })

  return (
    <group>
      <IceHexagonGuides />
      {ICE_POSES.map((pose, index) => (
        <group
          key={index}
          position={[pose.x, pose.y, pose.z]}
          quaternion={[pose.qx, pose.qy, pose.qz, pose.qw]}
          ref={(node) => {
            groups.current[index] = node
          }}
        >
          <H2OMolecule />
        </group>
      ))}
    </group>
  )
}

type MolSim = {
  count: number
  pos: Float32Array
  vel: Float32Array
  quat: Quaternion[]
  omega: Float32Array
}

const force = new Float32Array(48 * 3)
const torqueAxis = new Vector3()
const deltaQuat = new Quaternion()

function createPackedSim(count: number, spacing: number, jitter: number): MolSim {
  const pos = new Float32Array(count * 3)
  const vel = new Float32Array(count * 3)
  const omega = new Float32Array(count * 3)
  const quat: Quaternion[] = []
  const n = Math.ceil(count ** (1 / 3))
  const offset = ((n - 1) * spacing) / 2
  let i = 0

  for (let z = 0; z < n && i < count; z++) {
    for (let y = 0; y < n && i < count; y++) {
      for (let x = 0; x < n && i < count; x++) {
        const a = i * 3
        pos[a] = x * spacing - offset + (Math.random() - 0.5) * jitter
        pos[a + 1] = y * spacing - offset + (Math.random() - 0.5) * jitter
        pos[a + 2] = z * spacing - offset + (Math.random() - 0.5) * jitter
        vel[a] = (Math.random() - 0.5) * 0.3
        vel[a + 1] = (Math.random() - 0.5) * 0.3
        vel[a + 2] = (Math.random() - 0.5) * 0.3
        omega[a] = (Math.random() - 0.5) * 1.2
        omega[a + 1] = (Math.random() - 0.5) * 1.2
        omega[a + 2] = (Math.random() - 0.5) * 1.2
        quat.push(
          new Quaternion().setFromEuler(
            new Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
          ),
        )
        i += 1
      }
    }
  }

  return { count, pos, vel, quat, omega }
}

function rotateMolecules(sim: MolSim, dt: number, tumble: number) {
  for (let i = 0; i < sim.count; i++) {
    const a = i * 3
    sim.omega[a] = (sim.omega[a] + (Math.random() - 0.5) * tumble) * 0.98
    sim.omega[a + 1] = (sim.omega[a + 1] + (Math.random() - 0.5) * tumble) * 0.98
    sim.omega[a + 2] = (sim.omega[a + 2] + (Math.random() - 0.5) * tumble) * 0.98
    const speed = Math.hypot(sim.omega[a], sim.omega[a + 1], sim.omega[a + 2])
    if (speed < 1e-5) continue
    torqueAxis.set(sim.omega[a], sim.omega[a + 1], sim.omega[a + 2]).multiplyScalar(1 / speed)
    deltaQuat.setFromAxisAngle(torqueAxis, speed * dt)
    sim.quat[i]?.multiply(deltaQuat).normalize()
  }
}

function writeGroups(sim: MolSim, groups: Array<Group | null>, time = 0, shake = 0) {
  for (let i = 0; i < sim.count; i++) {
    const group = groups[i]
    const quat = sim.quat[i]
    if (!group || !quat) continue
    const a = i * 3
    const phase = i * 2.17
    group.position.set(
      sim.pos[a] + Math.sin(time * 26 + phase) * shake,
      sim.pos[a + 1] + Math.cos(time * 23 + phase * 0.8) * shake,
      sim.pos[a + 2] + Math.sin(time * 21 + phase * 1.3) * shake,
    )
    group.quaternion.copy(quat)
  }
}

function stepLiquid(sim: MolSim, dt: number) {
  const { count, pos, vel } = sim
  const sigma = 0.9
  const cutoffSq = (sigma * 2.3) ** 2
  const kick = 0.85 * Math.sqrt(dt)
  force.fill(0)

  for (let i = 0; i < count; i++) {
    const ia = i * 3
    for (let j = i + 1; j < count; j++) {
      const ja = j * 3
      const dx = pos[ja] - pos[ia]
      const dy = pos[ja + 1] - pos[ia + 1]
      const dz = pos[ja + 2] - pos[ia + 2]
      const distSq = dx * dx + dy * dy + dz * dz
      if (distSq > cutoffSq || distSq < 1e-8) continue
      const inv = 1 / Math.sqrt(distSq)
      const sr = sigma * inv
      const sr6 = sr ** 6
      const sr12 = sr6 * sr6
      let mag = (24 * 1.35 * (2 * sr12 - sr6)) / distSq
      mag = Math.max(-24, Math.min(24, mag))
      force[ia] -= mag * dx
      force[ia + 1] -= mag * dy
      force[ia + 2] -= mag * dz
      force[ja] += mag * dx
      force[ja + 1] += mag * dy
      force[ja + 2] += mag * dz
    }
  }

  for (let i = 0; i < count; i++) {
    const a = i * 3
    force[a] -= pos[a] * 0.55
    force[a + 1] -= pos[a + 1] * 0.55
    force[a + 2] -= pos[a + 2] * 0.55
    vel[a] = (vel[a] + force[a] * dt) * 0.88
    vel[a + 1] = (vel[a + 1] + force[a + 1] * dt) * 0.88
    vel[a + 2] = (vel[a + 2] + force[a + 2] * dt) * 0.88
    vel[a] += (Math.random() * 2 - 1) * kick
    vel[a + 1] += (Math.random() * 2 - 1) * kick
    vel[a + 2] += (Math.random() * 2 - 1) * kick
    const speed = Math.hypot(vel[a], vel[a + 1], vel[a + 2])
    if (speed > 0.95) {
      const scale = 0.95 / speed
      vel[a] *= scale
      vel[a + 1] *= scale
      vel[a + 2] *= scale
    }
    pos[a] += vel[a] * dt
    pos[a + 1] += vel[a + 1] * dt
    pos[a + 2] += vel[a + 2] * dt
  }

  rotateMolecules(sim, dt, 0.42)
}

function stepVapor(sim: MolSim, dt: number, box: number) {
  const { count, pos, vel } = sim
  for (let i = 0; i < count; i++) {
    const a = i * 3
    pos[a] += vel[a] * dt
    pos[a + 1] += vel[a + 1] * dt
    pos[a + 2] += vel[a + 2] * dt
    for (const axis of [0, 1, 2]) {
      const index = a + axis
      if (pos[index] > box) {
        pos[index] = box
        vel[index] *= -1
      } else if (pos[index] < -box) {
        pos[index] = -box
        vel[index] *= -1
      }
    }
  }
  rotateMolecules(sim, dt, 0.03)
}

function createVaporSim(count: number, box: number): MolSim {
  const sim = createPackedSim(count, box * 0.7, 0.8)
  for (let i = 0; i < count; i++) {
    const a = i * 3
    sim.pos[a] = (Math.random() * 2 - 1) * box * 0.7
    sim.pos[a + 1] = (Math.random() * 2 - 1) * box * 0.7
    sim.pos[a + 2] = (Math.random() * 2 - 1) * box * 0.7
    const heading = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
    if (heading.lengthSq() < 1e-6) heading.set(1, 0, 0)
    heading.normalize().multiplyScalar(0.7 + Math.random() * 0.5)
    sim.vel[a] = heading.x
    sim.vel[a + 1] = heading.y
    sim.vel[a + 2] = heading.z
  }
  return sim
}

function LiquidWater() {
  const sim = useRef<MolSim | null>(null)
  const groups = useRef<Array<Group | null>>(Array.from({ length: 14 }, () => null))

  useLayoutEffect(() => {
    if (!sim.current) sim.current = createPackedSim(14, 0.78, 0.05)
    writeGroups(sim.current, groups.current)
  }, [])

  useFrame((state, delta) => {
    if (!sim.current) sim.current = createPackedSim(14, 0.78, 0.05)
    stepLiquid(sim.current, Math.min(delta, 1 / 40))
    writeGroups(sim.current, groups.current, state.clock.elapsedTime, 0.07)
  })

  return (
    <group>
      {Array.from({ length: 14 }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            groups.current[index] = node
          }}
        >
          <H2OMolecule />
        </group>
      ))}
    </group>
  )
}

function WaterVapor() {
  const sim = useRef<MolSim | null>(null)
  const groups = useRef<Array<Group | null>>(Array.from({ length: 5 }, () => null))

  useLayoutEffect(() => {
    if (!sim.current) sim.current = createVaporSim(5, 2.35)
    writeGroups(sim.current, groups.current)
  }, [])

  useFrame((_, delta) => {
    if (!sim.current) sim.current = createVaporSim(5, 2.35)
    stepVapor(sim.current, Math.min(delta, 1 / 40), 2.35)
    writeGroups(sim.current, groups.current)
  })

  return (
    <group>
      {Array.from({ length: 5 }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            groups.current[index] = node
          }}
        >
          <H2OMolecule />
        </group>
      ))}
    </group>
  )
}

export function TresEstadosAgua() {
  const { messages } = useLocale()

  return (
    <>
      <div className="absolute inset-0 grid grid-cols-3" role="img" aria-label={messages.statesSceneLabel}>
        <StatePanel label={messages.ice} camera={[0, 2.6, 6.4]}>
          <IceLattice />
        </StatePanel>
        <StatePanel className="border-x border-line" label={messages.liquid} camera={[0, 1.5, 6.6]}>
          <LiquidWater />
        </StatePanel>
        <StatePanel label={messages.vapor} camera={[0, 1.1, 9.2]}>
          <WaterVapor />
        </StatePanel>
      </div>
      <SceneLegend label={messages.legendLabel}>
        <MoleculeLegend
          formula={messages.waterFormula}
          name={messages.waterLegend}
          parts={[
            { color: O_COLOR, label: messages.oxygen },
            { color: H_COLOR, label: messages.hydrogen },
          ]}
        />
      </SceneLegend>
    </>
  )
}
