import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Plane, Vector3 } from 'three'
import type { Mesh } from 'three'
import { useLocale } from '../../i18n/useLocale.ts'
import { MoleculeLegend, SceneLegend } from '../molecule-legend.tsx'
import { StageCanvas } from '../stage-canvas.tsx'

const COUNT = 52
const RADIUS = 0.23
const ATOM_COLOR = '#2f6f52'

type Sim = {
  pos: Float32Array
  vel: Float32Array
}

function createSim(): Sim {
  const pos = new Float32Array(COUNT * 3)
  const vel = new Float32Array(COUNT * 3)
  const n = Math.ceil(COUNT ** (1 / 3))
  const spacing = 0.5
  const offset = ((n - 1) * spacing) / 2
  let i = 0

  for (let z = 0; z < n && i < COUNT; z++) {
    for (let y = 0; y < n && i < COUNT; y++) {
      for (let x = 0; x < n && i < COUNT; x++) {
        const o = i * 3
        pos[o] = x * spacing - offset + (Math.random() - 0.5) * 0.04
        pos[o + 1] = y * spacing - offset + (Math.random() - 0.5) * 0.04
        pos[o + 2] = z * spacing - offset + (Math.random() - 0.5) * 0.04
        vel[o] = (Math.random() - 0.5) * 0.2
        vel[o + 1] = (Math.random() - 0.5) * 0.2
        vel[o + 2] = (Math.random() - 0.5) * 0.2
        i += 1
      }
    }
  }

  return { pos, vel }
}

const force = new Float32Array(COUNT * 3)

function stepSim(sim: Sim, dt: number, dragged: number, agitation: number) {
  const { pos, vel } = sim
  const t = Math.min(1, Math.max(0, agitation))
  const sigma = 0.34 + t * 0.44
  const cutoffSq = (sigma * 3.1) ** 2
  const epsilon = 3.2 - t * 2.1
  const centerPull = 0.28 - t * 0.18
  const damping = 0.985 - t * 0.05
  const maxSpeed = 0.55 + t * 5.2
  const kick = t * 3.4 * Math.sqrt(dt)
  force.fill(0)

  for (let i = 0; i < COUNT; i++) {
    const ia = i * 3
    for (let j = i + 1; j < COUNT; j++) {
      const ja = j * 3
      const dx = pos[ja] - pos[ia]
      const dy = pos[ja + 1] - pos[ia + 1]
      const dz = pos[ja + 2] - pos[ia + 2]
      const distSq = dx * dx + dy * dy + dz * dz
      if (distSq > cutoffSq || distSq < 1e-8) continue

      const invDist = 1 / Math.sqrt(distSq)
      const sr = sigma * invDist
      const sr2 = sr * sr
      const sr6 = sr2 * sr2 * sr2
      const sr12 = sr6 * sr6
      let magOverR2 = (24 * epsilon * (2 * sr12 - sr6)) / distSq
      magOverR2 = Math.max(-40, Math.min(40, magOverR2))

      force[ia] -= magOverR2 * dx
      force[ia + 1] -= magOverR2 * dy
      force[ia + 2] -= magOverR2 * dz
      force[ja] += magOverR2 * dx
      force[ja + 1] += magOverR2 * dy
      force[ja + 2] += magOverR2 * dz
    }
  }

  for (let i = 0; i < COUNT; i++) {
    if (i === dragged) {
      const a = i * 3
      vel[a] = 0
      vel[a + 1] = 0
      vel[a + 2] = 0
      continue
    }

    const a = i * 3
    force[a] -= pos[a] * centerPull
    force[a + 1] -= pos[a + 1] * centerPull
    force[a + 2] -= pos[a + 2] * centerPull

    vel[a] = (vel[a] + force[a] * dt) * damping
    vel[a + 1] = (vel[a + 1] + force[a + 1] * dt) * damping
    vel[a + 2] = (vel[a + 2] + force[a + 2] * dt) * damping

    vel[a] += (Math.random() * 2 - 1) * kick
    vel[a + 1] += (Math.random() * 2 - 1) * kick
    vel[a + 2] += (Math.random() * 2 - 1) * kick

    const speed = Math.hypot(vel[a], vel[a + 1], vel[a + 2])
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed
      vel[a] *= scale
      vel[a + 1] *= scale
      vel[a + 2] *= scale
    }

    pos[a] += vel[a] * dt
    pos[a + 1] += vel[a + 1] * dt
    pos[a + 2] += vel[a + 2] * dt
  }
}

function AtomCloud({
  agitation,
  onDragChange,
}: {
  agitation: number
  onDragChange: (dragging: boolean) => void
}) {
  const sim = useRef<Sim | null>(null)
  const meshes = useRef<Array<Mesh | null>>(Array.from({ length: COUNT }, () => null))
  const dragged = useRef(-1)
  const dragPlane = useRef(new Plane())
  const dragHit = useRef(new Vector3())
  const camDir = useRef(new Vector3())
  const agitationRef = useRef(agitation)
  const gl = useThree((state) => state.gl)

  useLayoutEffect(() => {
    agitationRef.current = agitation
  }, [agitation])

  useLayoutEffect(() => {
    if (!sim.current) sim.current = createSim()
    const current = sim.current
    for (let i = 0; i < COUNT; i++) {
      const mesh = meshes.current[i]
      if (!mesh) continue
      const a = i * 3
      mesh.position.set(current.pos[a], current.pos[a + 1], current.pos[a + 2])
    }
  }, [])

  useFrame((state, delta) => {
    if (!sim.current) sim.current = createSim()
    const current = sim.current

    if (dragged.current >= 0) {
      state.raycaster.setFromCamera(state.pointer, state.camera)
      if (state.raycaster.ray.intersectPlane(dragPlane.current, dragHit.current)) {
        const a = dragged.current * 3
        current.pos[a] = dragHit.current.x
        current.pos[a + 1] = dragHit.current.y
        current.pos[a + 2] = dragHit.current.z
      }
    }

    stepSim(current, Math.min(delta, 1 / 40), dragged.current, agitationRef.current)

    for (let i = 0; i < COUNT; i++) {
      const mesh = meshes.current[i]
      if (!mesh) continue
      const a = i * 3
      mesh.position.set(current.pos[a], current.pos[a + 1], current.pos[a + 2])
    }
  })

  useEffect(() => {
    function endDrag() {
      if (dragged.current < 0) return
      dragged.current = -1
      onDragChange(false)
      gl.domElement.style.cursor = 'auto'
    }

    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    return () => {
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
    }
  }, [gl, onDragChange])

  return (
    <group>
      {Array.from({ length: COUNT }, (_, index) => (
        <mesh
          key={index}
          castShadow={false}
          receiveShadow={false}
          ref={(node) => {
            meshes.current[index] = node
          }}
          onPointerDown={(event) => {
            event.stopPropagation()
            gl.domElement.setPointerCapture(event.pointerId)
            gl.domElement.style.cursor = 'grabbing'
            dragged.current = index
            event.camera.getWorldDirection(camDir.current)
            dragPlane.current.setFromNormalAndCoplanarPoint(camDir.current, event.object.position)
            onDragChange(true)
          }}
          onPointerOver={() => {
            if (dragged.current >= 0) return
            gl.domElement.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            if (dragged.current >= 0) return
            gl.domElement.style.cursor = 'auto'
          }}
        >
          <sphereGeometry args={[RADIUS, 18, 16]} />
          <meshStandardMaterial color={ATOM_COLOR} metalness={0.04} roughness={0.58} />
        </mesh>
      ))}
    </group>
  )
}

export function HipoteseAtomica() {
  const { messages } = useLocale()
  const [dragging, setDragging] = useState(false)
  const [agitation, setAgitation] = useState(0.5)

  return (
    <>
      <StageCanvas aria-label={messages.hypothesisSceneLabel} controlsEnabled={!dragging}>
        <AtomCloud agitation={agitation} onDragChange={setDragging} />
      </StageCanvas>
      <SceneLegend label={messages.legendLabel}>
        <MoleculeLegend
          formula={messages.atomLegend}
          parts={[{ color: ATOM_COLOR, label: messages.atom }]}
        />
      </SceneLegend>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-4">
        <label
          className="pointer-events-auto flex w-[min(100%,20rem)] flex-col gap-2 rounded-xl border border-line bg-paper/90 px-4 py-3 shadow-sm backdrop-blur-sm"
          onPointerDown={(event) => event.stopPropagation()}
        >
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
      </div>
    </>
  )
}
