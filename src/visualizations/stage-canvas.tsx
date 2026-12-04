import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'

const PAPER_SUNK = '#f1ebdf'

type StageCanvasProps = {
  children: ReactNode
  'aria-label': string
  controlsEnabled?: boolean
  camera?: {
    position: [number, number, number]
    fov?: number
  }
}

export function StageCanvas({
  children,
  'aria-label': ariaLabel,
  controlsEnabled = true,
  camera,
}: StageCanvasProps) {
  return (
    <div className="absolute inset-0 touch-none" role="img" aria-label={ariaLabel}>
      <Canvas
        className="h-full w-full"
        dpr={[1, 1.75]}
        flat
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        camera={{
          position: camera?.position ?? [0, 1.35, 7.2],
          fov: camera?.fov ?? 42,
          near: 0.1,
          far: 80,
        }}
      >
        <color attach="background" args={[PAPER_SUNK]} />
        <hemisphereLight args={['#f7f3ea', '#8a8074', 0.95]} />
        <directionalLight color="#fff6ea" intensity={1.15} position={[4.5, 6, 3]} />
        {children}
        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          enabled={controlsEnabled}
          maxDistance={14}
          minDistance={4.5}
        />
      </Canvas>
    </div>
  )
}
