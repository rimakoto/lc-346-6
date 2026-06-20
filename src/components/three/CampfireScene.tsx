import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Ground } from './Ground'
import { Stones } from './Stones'
import { WoodLogs } from './WoodLogs'
import { FlameParticles } from './FlameParticles'
import { SparkParticles } from './SparkParticles'
import { Tent } from './Tent'
import { Stars } from './Stars'
import { FireLight } from './FireLight'
import { useCampfireStore } from '@/store/campfire'
import { useEffect } from 'react'

function FireDecayController() {
  const decreaseFire = useCampfireStore((s) => s.decreaseFire)

  useFrame((_, delta) => {
    decreaseFire(delta * 1.2)
  })

  return null
}

function CameraController() {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 3.2, 6.5)
    camera.lookAt(0, 0.5, 0)
  }, [camera])

  return null
}

export function CampfireScene({ onCanvasClick }: { onCanvasClick: () => void }) {
  return (
    <Canvas
      shadows
      camera={{ fov: 50, near: 0.1, far: 200 }}
      onPointerDown={onCanvasClick}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#0a0e1a']} />
      <fog attach="fog" args={['#0a0e1a', 15, 45]} />

      <CameraController />
      <FireDecayController />

      <ambientLight intensity={0.04} color="#4a5a8a" />
      <directionalLight
        position={[-10, 15, -8]}
        intensity={0.06}
        color="#8a9abd"
      />
      <FireLight />

      <Stars />
      <Ground />
      <Stones />
      <WoodLogs />
      <FlameParticles />
      <SparkParticles />
      <Tent />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={4}
        maxDistance={12}
        minPolarAngle={Math.PI / 3.5}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0.5, 0]}
        enableDamping
        dampingFactor={0.05}
      />

      <EffectComposer>
        <Bloom
          intensity={0.8}
          luminanceThreshold={0.3}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette eskil={false} offset={0.25} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  )
}
