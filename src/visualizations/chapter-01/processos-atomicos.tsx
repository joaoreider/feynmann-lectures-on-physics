import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState } from 'react'
import { Euler, Quaternion, Vector3 } from 'three'
import type { Group, Mesh } from 'three'
import { useLocale } from '../../i18n/useLocale.ts'
import { StageCanvas } from '../stage-canvas.tsx'

const O_COLOR = '#2f6f52'
const H_COLOR = '#e8e0d2'
const NA_COLOR = '#c47b4a'
const CL_COLOR = '#5c6b84'
const LATTICE_GUIDE_COLOR = '#8a8074'
const O_RADIUS = 0.15
const H_RADIUS = 0.085
const BOND = 0.32
const HOH_HALF = ((104.5 * Math.PI) / 180) / 2
const HX = Math.sin(HOH_HALF) * BOND
const HZ = Math.cos(HOH_HALF) * BOND
const NA_RADIUS = 0.13
const CL_RADIUS = 0.19

const EVAP_COUNT = 22
const EVAP_FLOOR = -1.25
const EVAP_CEILING = 1.45
const EVAP_WALL = 1.55
const EVAP_SIGMA = 0.78

const ION_COUNT = 27
const WATER_COUNT = 14
const LATTICE = 0.64
const CRYSTAL_BOX = 1.72
const SHELL_RADIUS = 1.5
const DETACH_DIST = 1.08
const CAPTURE_DIST = 0.46
const VACANCY_REACH = 1.4

const EVAPORATION_CAMERA: [number, number, number] = [0, 0.85, 5.7]
const DISSOLUTION_CAMERA: [number, number, number] = [0, 0.95, 5.55]

type SceneId = 'evaporation' | 'dissolution'

function WaterMolecule() {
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

function pairMagnitude(distSq: number, sigma: number, epsilon: number, attract: boolean) {
  const cutoff = sigma * (attract ? 2.3 : 1.15)
  if (distSq > cutoff * cutoff || distSq < 1e-8) return 0
  const sr = sigma / Math.sqrt(distSq)
  const sr2 = sr * sr
  const sr6 = sr2 * sr2 * sr2
  const sr12 = sr6 * sr6
  const mag = (24 * epsilon * (2 * sr12 - sr6)) / distSq
  if (!attract && mag < 0) return 0
  return Math.max(-28, Math.min(28, mag))
}

const torqueAxis = new Vector3()
const deltaQuat = new Quaternion()

function rotateOne(
  quat: Quaternion,
  omega: Float32Array,
  index: number,
  dt: number,
  tumble: number,
) {
  const a = index * 3
  omega[a] = (omega[a] + (Math.random() - 0.5) * tumble) * 0.98
  omega[a + 1] = (omega[a + 1] + (Math.random() - 0.5) * tumble) * 0.98
  omega[a + 2] = (omega[a + 2] + (Math.random() - 0.5) * tumble) * 0.98
  const ox = omega[a]
  const oy = omega[a + 1]
  const oz = omega[a + 2]
  const speed = Math.hypot(ox, oy, oz)
  if (speed < 1e-5) return
  torqueAxis.set(ox / speed, oy / speed, oz / speed)
  deltaQuat.setFromAxisAngle(torqueAxis, speed * dt)
  quat.multiply(deltaQuat).normalize()
}

function capSpeed(vel: Float32Array, index: number, maxSpeed: number) {
  const a = index * 3
  const speed = Math.hypot(vel[a], vel[a + 1], vel[a + 2])
  if (speed <= maxSpeed || speed < 1e-8) return
  const scale = maxSpeed / speed
  vel[a] *= scale
  vel[a + 1] *= scale
  vel[a + 2] *= scale
}

type EvapSim = {
  count: number
  pos: Float32Array
  vel: Float32Array
  phase: Uint8Array
  quat: Quaternion[]
  omega: Float32Array
}

const evapForce = new Float32Array(EVAP_COUNT * 3)
const yScratch: number[] = []

function createEvapSim(): EvapSim {
  const pos = new Float32Array(EVAP_COUNT * 3)
  const vel = new Float32Array(EVAP_COUNT * 3)
  const phase = new Uint8Array(EVAP_COUNT)
  const omega = new Float32Array(EVAP_COUNT * 3)
  const quat: Quaternion[] = []
  const spots: Array<[number, number, number]> = []
  for (let z = 0; z < 4; z++) {
    for (let x = 0; x < 4; x++) spots.push([(x - 1.5) * 0.72, EVAP_FLOOR + 0.4, (z - 1.5) * 0.72])
  }
  for (let z = 0; z < 2; z++) {
    for (let x = 0; x < 3; x++) spots.push([(x - 1) * 0.72, EVAP_FLOOR + 1.05, (z - 0.5) * 0.72])
  }

  for (let i = 0; i < EVAP_COUNT; i++) {
    const spot = spots[i]
    const a = i * 3
    pos[a] = spot ? spot[0] : 0
    pos[a + 1] = spot ? spot[1] : EVAP_FLOOR + 0.4
    pos[a + 2] = spot ? spot[2] : 0
    vel[a] = (Math.random() - 0.5) * 0.12
    vel[a + 1] = (Math.random() - 0.5) * 0.12
    vel[a + 2] = (Math.random() - 0.5) * 0.12
    omega[a] = (Math.random() - 0.5) * 0.8
    omega[a + 1] = (Math.random() - 0.5) * 0.8
    omega[a + 2] = (Math.random() - 0.5) * 0.8
    quat.push(
      new Quaternion().setFromEuler(
        new Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      ),
    )
  }

  return { count: EVAP_COUNT, pos, vel, phase, quat, omega }
}

function liquidSurface(sim: EvapSim) {
  yScratch.length = 0
  for (let i = 0; i < sim.count; i++) {
    if (sim.phase[i] !== 0) continue
    yScratch.push(sim.pos[i * 3 + 1])
  }
  if (yScratch.length === 0) return { y: EVAP_FLOOR, top: EVAP_FLOOR, count: 0 }
  yScratch.sort((a, b) => a - b)
  const last = yScratch.length - 1
  return {
    y: yScratch[Math.floor(last * 0.55)] ?? EVAP_FLOOR,
    top: yScratch[last] ?? EVAP_FLOOR,
    count: yScratch.length,
  }
}

function containEvap(sim: EvapSim, index: number, liquid: boolean) {
  const a = index * 3
  const { pos, vel } = sim
  for (const axis of [0, 2]) {
    const k = a + axis
    if (pos[k] > EVAP_WALL) {
      pos[k] = EVAP_WALL
      vel[k] *= liquid ? -0.35 : -0.92
    } else if (pos[k] < -EVAP_WALL) {
      pos[k] = -EVAP_WALL
      vel[k] *= liquid ? -0.35 : -0.92
    }
  }
  const y = a + 1
  if (pos[y] < EVAP_FLOOR) {
    pos[y] = EVAP_FLOOR
    vel[y] = Math.abs(vel[y]) * (liquid ? 0.12 : 0.92)
  } else if (pos[y] > EVAP_CEILING) {
    pos[y] = EVAP_CEILING
    vel[y] = -Math.abs(vel[y]) * (liquid ? 0.4 : 0.92)
  }
}

function stepEvaporation(sim: EvapSim, dt: number, agitation: number) {
  const t = Math.min(1, Math.max(0, agitation))
  const { count, pos, vel, phase, quat, omega } = sim
  evapForce.fill(0)

  for (let i = 0; i < count; i++) {
    const ia = i * 3
    for (let j = i + 1; j < count; j++) {
      const ja = j * 3
      const bothLiquid = phase[i] === 0 && phase[j] === 0
      const dx = pos[ja] - pos[ia]
      const dy = pos[ja + 1] - pos[ia + 1]
      const dz = pos[ja + 2] - pos[ia + 2]
      const mag = pairMagnitude(
        dx * dx + dy * dy + dz * dz,
        EVAP_SIGMA,
        bothLiquid ? 1.05 : 0.6,
        bothLiquid,
      )
      if (mag === 0) continue
      evapForce[ia] -= mag * dx
      evapForce[ia + 1] -= mag * dy
      evapForce[ia + 2] -= mag * dz
      evapForce[ja] += mag * dx
      evapForce[ja + 1] += mag * dy
      evapForce[ja + 2] += mag * dz
    }
  }

  const kickScale = Math.sqrt(dt)
  for (let i = 0; i < count; i++) {
    const a = i * 3
    const liquid = phase[i] === 0
    if (liquid) {
      evapForce[a] -= pos[a] * 0.7
      evapForce[a + 1] -= 4.8
      evapForce[a + 2] -= pos[a + 2] * 0.7
    } else {
      evapForce[a + 1] -= 1.15
    }
    const damp = liquid ? 0.9 : 0.997
    const kick = (liquid ? 0.2 + t * 2.4 : 0.05) * kickScale
    vel[a] = (vel[a] + evapForce[a] * dt) * damp + (Math.random() * 2 - 1) * kick
    vel[a + 1] = (vel[a + 1] + evapForce[a + 1] * dt) * damp + (Math.random() * 2 - 1) * kick
    vel[a + 2] = (vel[a + 2] + evapForce[a + 2] * dt) * damp + (Math.random() * 2 - 1) * kick
    capSpeed(vel, i, liquid ? 0.45 + t * 2 : 2.2)
    pos[a] += vel[a] * dt
    pos[a + 1] += vel[a + 1] * dt
    pos[a + 2] += vel[a + 2] * dt
    containEvap(sim, i, liquid)
    const moleculeQuat = quat[i]
    if (moleculeQuat) rotateOne(moleculeQuat, omega, i, dt, liquid ? 0.08 + t * 0.36 : 0.05)
  }

  let surface = liquidSurface(sim)
  for (let i = 0; i < count; i++) {
    if (phase[i] !== 1) continue
    const y = pos[i * 3 + 1]
    const backInLiquid = surface.count > 0 ? y <= surface.y + 0.05 : y <= EVAP_FLOOR + 0.25
    if (!backInLiquid) continue
    const a = i * 3
    const speed = Math.hypot(vel[a], vel[a + 1], vel[a + 2])
    if (speed < 2.15) {
      phase[i] = 0
      vel[a] *= 0.3
      vel[a + 1] *= 0.15
      vel[a + 2] *= 0.3
    } else if (surface.count > 0 && vel[a + 1] < 0) {
      pos[a + 1] = surface.top + 0.12
      vel[a + 1] = Math.abs(vel[a + 1]) * 0.45
    }
  }

  surface = liquidSurface(sim)
  const escapeVy = 0.3 - t * 0.2
  const escapeRate = (0.22 + t * 0.9) * dt
  let escaped = 0
  for (let i = 0; i < count; i++) {
    if (phase[i] !== 0 || surface.count === 0) continue
    const a = i * 3
    if (pos[a + 1] < surface.top - 0.25 || vel[a + 1] <= escapeVy) continue
    if (Math.random() >= escapeRate) continue
    phase[i] = 1
    pos[a + 1] = Math.min(EVAP_CEILING - 0.08, Math.max(pos[a + 1], surface.top + 0.5))
    vel[a + 1] = Math.max(vel[a + 1], 1.5 + Math.random() * 0.4)
    escaped += 1
  }

  if (escaped > 0) {
    const cool = Math.max(0.7, 0.86 ** escaped)
    for (let i = 0; i < count; i++) {
      if (phase[i] !== 0) continue
      const a = i * 3
      vel[a] *= cool
      vel[a + 1] *= cool
      vel[a + 2] *= cool
    }
  }
}

function writeMolecules(sim: { pos: Float32Array; quat: Quaternion[]; count: number }, groups: Array<Group | null>) {
  for (let i = 0; i < sim.count; i++) {
    const group = groups[i]
    const quat = sim.quat[i]
    if (!group || !quat) continue
    const a = i * 3
    group.position.set(sim.pos[a], sim.pos[a + 1], sim.pos[a + 2])
    group.quaternion.copy(quat)
  }
}

function Evaporation({ agitation }: { agitation: number }) {
  const sim = useRef<EvapSim | null>(null)
  const groups = useRef<Array<Group | null>>(Array.from({ length: EVAP_COUNT }, () => null))
  const agitationRef = useRef(agitation)

  useLayoutEffect(() => {
    agitationRef.current = agitation
  }, [agitation])

  useLayoutEffect(() => {
    if (!sim.current) sim.current = createEvapSim()
    writeMolecules(sim.current, groups.current)
  }, [])

  useFrame((_, delta) => {
    if (!sim.current) sim.current = createEvapSim()
    stepEvaporation(sim.current, Math.min(delta, 1 / 40), agitationRef.current)
    writeMolecules(sim.current, groups.current)
  })

  return (
    <group position={[0, 0.62, 0]}>
      {Array.from({ length: EVAP_COUNT }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            groups.current[index] = node
          }}
        >
          <WaterMolecule />
        </group>
      ))}
    </group>
  )
}

const SITE_POS = new Float32Array(ION_COUNT * 3)
const SITE_SPECIES = new Uint8Array(ION_COUNT)
const LATTICE_GUIDES: Array<[number, number, number]> = []

function latticePoint(ix: number, iy: number, iz: number): [number, number, number] {
  return [(ix - 1) * LATTICE, (iy - 1) * LATTICE, (iz - 1) * LATTICE]
}

for (let iz = 0; iz < 3; iz++) {
  for (let iy = 0; iy < 3; iy++) {
    for (let ix = 0; ix < 3; ix++) {
      const site = ix + iy * 3 + iz * 9
      const a = site * 3
      SITE_POS[a] = (ix - 1) * LATTICE
      SITE_POS[a + 1] = (iy - 1) * LATTICE
      SITE_POS[a + 2] = (iz - 1) * LATTICE
      SITE_SPECIES[site] = (ix + iy + iz) & 1
      if (ix < 2) LATTICE_GUIDES.push(latticePoint(ix, iy, iz), latticePoint(ix + 1, iy, iz))
      if (iy < 2) LATTICE_GUIDES.push(latticePoint(ix, iy, iz), latticePoint(ix, iy + 1, iz))
      if (iz < 2) LATTICE_GUIDES.push(latticePoint(ix, iy, iz), latticePoint(ix, iy, iz + 1))
    }
  }
}

function SaltLatticeGuides() {
  return (
    <Line
      segments
      dashed
      color={LATTICE_GUIDE_COLOR}
      dashSize={0.08}
      depthWrite={false}
      gapSize={0.06}
      lineWidth={1.4}
      opacity={0.6}
      points={LATTICE_GUIDES}
      transparent
    />
  )
}

const FACE_NEIGHBORS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
]

type CrystalSim = {
  ionPos: Float32Array
  ionVel: Float32Array
  bound: Uint8Array
  cooldown: Float32Array
  siteOf: Int16Array
  occupied: Int16Array
  waterPos: Float32Array
  waterVel: Float32Array
  waterQuat: Quaternion[]
  waterOmega: Float32Array
}

const waterForce = new Float32Array(WATER_COUNT * 3)
const ionForce = new Float32Array(ION_COUNT * 3)

function createCrystal(): CrystalSim {
  const ionPos = new Float32Array(SITE_POS)
  const ionVel = new Float32Array(ION_COUNT * 3)
  const bound = new Uint8Array(ION_COUNT).fill(1)
  const cooldown = new Float32Array(ION_COUNT)
  const siteOf = new Int16Array(ION_COUNT)
  const occupied = new Int16Array(ION_COUNT).fill(-1)
  for (let i = 0; i < ION_COUNT; i++) {
    siteOf[i] = i
    occupied[i] = i
  }

  const waterPos = new Float32Array(WATER_COUNT * 3)
  const waterVel = new Float32Array(WATER_COUNT * 3)
  const waterOmega = new Float32Array(WATER_COUNT * 3)
  const waterQuat: Quaternion[] = []
  for (let i = 0; i < WATER_COUNT; i++) {
    const a = i * 3
    const y = 1 - ((i + 0.5) * 2) / WATER_COUNT
    const ring = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = i * 2.399963
    waterPos[a] = Math.cos(theta) * ring * SHELL_RADIUS
    waterPos[a + 1] = y * SHELL_RADIUS
    waterPos[a + 2] = Math.sin(theta) * ring * SHELL_RADIUS
    waterVel[a] = -Math.sin(theta) * 0.32
    waterVel[a + 1] = (Math.random() - 0.5) * 0.2
    waterVel[a + 2] = Math.cos(theta) * 0.32
    waterOmega[a] = (Math.random() - 0.5) * 0.8
    waterOmega[a + 1] = (Math.random() - 0.5) * 0.8
    waterOmega[a + 2] = (Math.random() - 0.5) * 0.8
    waterQuat.push(
      new Quaternion().setFromEuler(
        new Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      ),
    )
  }

  return {
    ionPos,
    ionVel,
    bound,
    cooldown,
    siteOf,
    occupied,
    waterPos,
    waterVel,
    waterQuat,
    waterOmega,
  }
}

function siteExposed(occupied: Int16Array, site: number) {
  const ix = site % 3
  const iy = Math.floor(site / 3) % 3
  const iz = Math.floor(site / 9)
  for (const [dx, dy, dz] of FACE_NEIGHBORS) {
    const nx = ix + dx
    const ny = iy + dy
    const nz = iz + dz
    if (nx < 0 || nx > 2 || ny < 0 || ny > 2 || nz < 0 || nz > 2) return true
    if (occupied[nx + ny * 3 + nz * 9] < 0) return true
  }
  return false
}

function containCrystal(pos: Float32Array, vel: Float32Array, index: number) {
  const a = index * 3
  for (let axis = 0; axis < 3; axis++) {
    const k = a + axis
    if (pos[k] > CRYSTAL_BOX) {
      pos[k] = CRYSTAL_BOX
      vel[k] *= -0.55
    } else if (pos[k] < -CRYSTAL_BOX) {
      pos[k] = -CRYSTAL_BOX
      vel[k] *= -0.55
    }
  }
}

function placeBoundIons(sim: CrystalSim, time: number) {
  for (let i = 0; i < ION_COUNT; i++) {
    if (sim.bound[i] !== 1) continue
    const a = i * 3
    const b = sim.siteOf[i] * 3
    const phase = i * 1.37
    sim.ionPos[a] = SITE_POS[b] + Math.sin(time * 6.2 + phase) * 0.028
    sim.ionPos[a + 1] = SITE_POS[b + 1] + Math.cos(time * 5.4 + phase) * 0.024
    sim.ionPos[a + 2] = SITE_POS[b + 2] + Math.sin(time * 5.1 + phase * 0.7) * 0.028
    sim.ionVel[a] = 0
    sim.ionVel[a + 1] = 0
    sim.ionVel[a + 2] = 0
  }
}

function stepCrystal(sim: CrystalSim, dt: number, time: number) {
  const { ionPos, ionVel, bound, cooldown, waterPos, waterVel, waterQuat, waterOmega } = sim
  placeBoundIons(sim, time)
  waterForce.fill(0)
  ionForce.fill(0)

  for (let i = 0; i < WATER_COUNT; i++) {
    const ia = i * 3
    for (let j = i + 1; j < WATER_COUNT; j++) {
      const ja = j * 3
      const dx = waterPos[ja] - waterPos[ia]
      const dy = waterPos[ja + 1] - waterPos[ia + 1]
      const dz = waterPos[ja + 2] - waterPos[ia + 2]
      const mag = pairMagnitude(dx * dx + dy * dy + dz * dz, 0.86, 0.9, true)
      if (mag === 0) continue
      waterForce[ia] -= mag * dx
      waterForce[ia + 1] -= mag * dy
      waterForce[ia + 2] -= mag * dz
      waterForce[ja] += mag * dx
      waterForce[ja + 1] += mag * dy
      waterForce[ja + 2] += mag * dz
    }

    const radius = Math.hypot(waterPos[ia], waterPos[ia + 1], waterPos[ia + 2]) || 1
    const radial = (SHELL_RADIUS - radius) * 2.5
    waterForce[ia] += (waterPos[ia] / radius) * radial
    waterForce[ia + 1] += (waterPos[ia + 1] / radius) * radial
    waterForce[ia + 2] += (waterPos[ia + 2] / radius) * radial

    for (let ion = 0; ion < ION_COUNT; ion++) {
      const ja = ion * 3
      const dx = ionPos[ja] - waterPos[ia]
      const dy = ionPos[ja + 1] - waterPos[ia + 1]
      const dz = ionPos[ja + 2] - waterPos[ia + 2]
      const distSq = dx * dx + dy * dy + dz * dz
      const free = bound[ion] === 0
      const mag = pairMagnitude(distSq, free ? 0.62 : 0.78, free ? 0.85 : 1.4, false)
      if (mag === 0) continue
      waterForce[ia] -= mag * dx
      waterForce[ia + 1] -= mag * dy
      waterForce[ia + 2] -= mag * dz
      if (free) {
        ionForce[ja] += mag * dx
        ionForce[ja + 1] += mag * dy
        ionForce[ja + 2] += mag * dz
      }
    }
  }

  const kick = 0.62 * Math.sqrt(dt)
  const ionDamp = 0.45 ** dt
  for (let i = 0; i < WATER_COUNT; i++) {
    const a = i * 3
    waterVel[a] = (waterVel[a] + waterForce[a] * dt) * 0.9 + (Math.random() * 2 - 1) * kick
    waterVel[a + 1] = (waterVel[a + 1] + waterForce[a + 1] * dt) * 0.9 + (Math.random() * 2 - 1) * kick
    waterVel[a + 2] = (waterVel[a + 2] + waterForce[a + 2] * dt) * 0.9 + (Math.random() * 2 - 1) * kick
    capSpeed(waterVel, i, 0.95)
    waterPos[a] += waterVel[a] * dt
    waterPos[a + 1] += waterVel[a + 1] * dt
    waterPos[a + 2] += waterVel[a + 2] * dt
    containCrystal(waterPos, waterVel, i)
    const quat = waterQuat[i]
    if (quat) rotateOne(quat, waterOmega, i, dt, 0.28)
  }

  for (let ion = 0; ion < ION_COUNT; ion++) {
    if (cooldown[ion] > 0) cooldown[ion] = Math.max(0, cooldown[ion] - dt)
    if (bound[ion] === 1) continue
    const a = ion * 3
    ionForce[a] -= ionPos[a] * 0.22
    ionForce[a + 1] -= ionPos[a + 1] * 0.22
    ionForce[a + 2] -= ionPos[a + 2] * 0.22

    let vacancy = -1
    let vacancySq = VACANCY_REACH * VACANCY_REACH
    let towardX = 0
    let towardY = 0
    let towardZ = 0
    for (let site = 0; site < ION_COUNT; site++) {
      if (sim.occupied[site] !== -1 || SITE_SPECIES[site] !== SITE_SPECIES[ion]) continue
      const b = site * 3
      const dx = SITE_POS[b] - ionPos[a]
      const dy = SITE_POS[b + 1] - ionPos[a + 1]
      const dz = SITE_POS[b + 2] - ionPos[a + 2]
      const distSq = dx * dx + dy * dy + dz * dz
      if (distSq >= vacancySq) continue
      vacancy = site
      vacancySq = distSq
      towardX = dx
      towardY = dy
      towardZ = dz
    }

    const dist = Math.sqrt(vacancySq)
    if (vacancy >= 0 && cooldown[ion] <= 0 && dist < CAPTURE_DIST) {
      sim.bound[ion] = 1
      sim.siteOf[ion] = vacancy
      sim.occupied[vacancy] = ion
      cooldown[ion] = 0.85
      ionVel[a] = 0
      ionVel[a + 1] = 0
      ionVel[a + 2] = 0
      ionPos[a] = SITE_POS[vacancy * 3]
      ionPos[a + 1] = SITE_POS[vacancy * 3 + 1]
      ionPos[a + 2] = SITE_POS[vacancy * 3 + 2]
      continue
    }

    if (vacancy >= 0 && cooldown[ion] <= 0 && dist > 0.72) {
      ionVel[a] += (towardX / dist) * 0.95 * dt
      ionVel[a + 1] += (towardY / dist) * 0.95 * dt
      ionVel[a + 2] += (towardZ / dist) * 0.95 * dt
    }

    const wander = 0.4 * Math.sqrt(dt)
    ionVel[a] = (ionVel[a] + ionForce[a] * dt) * ionDamp + (Math.random() * 2 - 1) * wander
    ionVel[a + 1] = (ionVel[a + 1] + ionForce[a + 1] * dt) * ionDamp + (Math.random() * 2 - 1) * wander
    ionVel[a + 2] = (ionVel[a + 2] + ionForce[a + 2] * dt) * ionDamp + (Math.random() * 2 - 1) * wander
    capSpeed(ionVel, ion, 1.25)
    ionPos[a] += ionVel[a] * dt
    ionPos[a + 1] += ionVel[a + 1] * dt
    ionPos[a + 2] += ionVel[a + 2] * dt
    containCrystal(ionPos, ionVel, ion)
  }

  const detachSq = DETACH_DIST * DETACH_DIST
  for (let ion = 0; ion < ION_COUNT; ion++) {
    if (bound[ion] !== 1 || cooldown[ion] > 0) continue
    const site = sim.siteOf[ion]
    if (!siteExposed(sim.occupied, site)) continue
    const a = ion * 3
    let nearest = detachSq
    for (let w = 0; w < WATER_COUNT; w++) {
      const b = w * 3
      const dx = waterPos[b] - ionPos[a]
      const dy = waterPos[b + 1] - ionPos[a + 1]
      const dz = waterPos[b + 2] - ionPos[a + 2]
      const distSq = dx * dx + dy * dy + dz * dz
      if (distSq < nearest) nearest = distSq
    }
    if (nearest >= detachSq || Math.random() >= 0.085 * dt) continue
    sim.occupied[site] = -1
    bound[ion] = 0
    cooldown[ion] = 0.55
    const outward = Math.hypot(ionPos[a], ionPos[a + 1], ionPos[a + 2]) || 1
    ionVel[a] = (ionPos[a] / outward) * 1.15
    ionVel[a + 1] = (ionPos[a + 1] / outward) * 1.15
    ionVel[a + 2] = (ionPos[a + 2] / outward) * 1.15
  }
}

function Dissolution() {
  const sim = useRef<CrystalSim | null>(null)
  const ions = useRef<Array<Mesh | null>>(Array.from({ length: ION_COUNT }, () => null))
  const waters = useRef<Array<Group | null>>(Array.from({ length: WATER_COUNT }, () => null))

  useLayoutEffect(() => {
    if (!sim.current) sim.current = createCrystal()
    const current = sim.current
    for (let i = 0; i < ION_COUNT; i++) {
      const mesh = ions.current[i]
      if (!mesh) continue
      const a = i * 3
      mesh.position.set(current.ionPos[a], current.ionPos[a + 1], current.ionPos[a + 2])
    }
    for (let i = 0; i < WATER_COUNT; i++) {
      const group = waters.current[i]
      const quat = current.waterQuat[i]
      if (!group || !quat) continue
      const a = i * 3
      group.position.set(current.waterPos[a], current.waterPos[a + 1], current.waterPos[a + 2])
      group.quaternion.copy(quat)
    }
  }, [])

  useFrame((state, delta) => {
    if (!sim.current) sim.current = createCrystal()
    const current = sim.current
    stepCrystal(current, Math.min(delta, 1 / 40), state.clock.elapsedTime)
    for (let i = 0; i < ION_COUNT; i++) {
      const mesh = ions.current[i]
      if (!mesh) continue
      const a = i * 3
      mesh.position.set(current.ionPos[a], current.ionPos[a + 1], current.ionPos[a + 2])
    }
    for (let i = 0; i < WATER_COUNT; i++) {
      const group = waters.current[i]
      const quat = current.waterQuat[i]
      if (!group || !quat) continue
      const a = i * 3
      group.position.set(current.waterPos[a], current.waterPos[a + 1], current.waterPos[a + 2])
      group.quaternion.copy(quat)
    }
  })

  return (
    <group>
      <SaltLatticeGuides />
      {Array.from({ length: ION_COUNT }, (_, index) => {
        const sodium = SITE_SPECIES[index] === 0
        return (
          <mesh
            key={index}
            ref={(node) => {
              ions.current[index] = node
            }}
          >
            <sphereGeometry args={[sodium ? NA_RADIUS : CL_RADIUS, 16, 14]} />
            <meshStandardMaterial
              color={sodium ? NA_COLOR : CL_COLOR}
              metalness={0.04}
              roughness={0.52}
            />
          </mesh>
        )
      })}
      {Array.from({ length: WATER_COUNT }, (_, index) => (
        <group
          key={index}
          ref={(node) => {
            waters.current[index] = node
          }}
        >
          <WaterMolecule />
        </group>
      ))}
    </group>
  )
}

function MoleculeLegend({
  formula,
  name,
  parts,
}: {
  formula: string
  name: string
  parts: ReadonlyArray<{ color: string; label: string }>
}) {
  return (
    <div>
      <p className="text-sm text-ink">
        <span className="font-semibold">{formula}</span>
        <span className="text-muted"> {name}</span>
      </p>
      <ul className="mt-1.5 flex flex-col gap-1">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2 text-sm text-ink">
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full border border-ink/20"
              style={{ backgroundColor: part.color }}
            />
            {part.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ProcessosAtomicos() {
  const { messages } = useLocale()
  const [scene, setScene] = useState<SceneId>('evaporation')
  const [agitation, setAgitation] = useState(0.8)
  const sceneLabel =
    scene === 'evaporation' ? messages.evaporationSceneLabel : messages.dissolutionSceneLabel

  return (
    <>
      <StageCanvas
        key={scene}
        aria-label={sceneLabel}
        camera={{ position: scene === 'evaporation' ? EVAPORATION_CAMERA : DISSOLUTION_CAMERA }}
      >
        {scene === 'evaporation' ? <Evaporation agitation={agitation} /> : <Dissolution />}
      </StageCanvas>
      <div
        className="pointer-events-none absolute top-4 left-4 z-10 max-w-[17rem] rounded-xl border border-line bg-paper/90 px-4 py-3 shadow-sm backdrop-blur-sm"
        aria-label={messages.legendLabel}
      >
        <MoleculeLegend
          formula={messages.waterFormula}
          name={messages.waterLegend}
          parts={[
            { color: O_COLOR, label: messages.oxygen },
            { color: H_COLOR, label: messages.hydrogen },
          ]}
        />
        {scene === 'dissolution' ? (
          <div className="mt-3 border-t border-line pt-3">
            <MoleculeLegend
              formula={messages.saltFormula}
              name={messages.saltLegend}
              parts={[
                { color: NA_COLOR, label: messages.sodium },
                { color: CL_COLOR, label: messages.chlorine },
              ]}
            />
          </div>
        ) : null}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-4">
        <div
          className="pointer-events-auto flex w-[min(100%,22rem)] flex-col gap-3 rounded-xl border border-line bg-paper/90 px-4 py-3 shadow-sm backdrop-blur-sm"
          onPointerDown={(event) => event.stopPropagation()}
        >
          <div
            role="group"
            aria-label={messages.processesSceneLabel}
            className="grid grid-cols-2 gap-1 rounded-full bg-line p-0.5"
          >
            {(
              [
                ['evaporation', messages.evaporation],
                ['dissolution', messages.dissolution],
              ] as const
            ).map(([id, label]) => {
              const selected = scene === id
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setScene(id)}
                  className={[
                    'cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold whitespace-nowrap',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss',
                    selected ? 'bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink',
                  ].join(' ')}
                >
                  {label}
                </button>
              )
            })}
          </div>
          {scene === 'evaporation' ? (
            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
                {messages.agitation}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(agitation * 100)}
                onInput={(event) => setAgitation(Number(event.currentTarget.value) / 100)}
                onChange={(event) => setAgitation(Number(event.currentTarget.value) / 100)}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
              />
            </label>
          ) : null}
        </div>
      </div>
    </>
  )
}
