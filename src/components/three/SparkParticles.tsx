import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCampfireStore } from '@/store/campfire'

interface SparkData {
  velocity: THREE.Vector3
  life: number
  maxLife: number
}

export function SparkParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const sparkData = useRef<SparkData[]>([])
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)
  const maxParticles = 50

  const positions = useMemo(() => {
    const pos = new Float32Array(maxParticles * 3)
    for (let i = 0; i < maxParticles; i++) {
      pos[i * 3 + 1] = -100
      sparkData.current.push({
        velocity: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
      })
    }
    return pos
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const intensity = fireIntensity / 100
    const spawnChance = intensity * 0.8
    const geo = pointsRef.current.geometry
    const posAttr = geo.attributes.position as THREE.BufferAttribute

    for (let i = 0; i < maxParticles; i++) {
      const s = sparkData.current[i]
      if (s.life > 0) {
        s.life -= delta
        if (s.life <= 0) {
          posAttr.setXYZ(i, 0, -100, 0)
        } else {
          const x = posAttr.getX(i)
          const y = posAttr.getY(i)
          const z = posAttr.getZ(i)
          s.velocity.y -= delta * 0.3
          posAttr.setXYZ(
            i,
            x + s.velocity.x * delta,
            y + s.velocity.y * delta,
            z + s.velocity.z * delta,
          )
        }
      }
    }

    if (Math.random() < spawnChance) {
      for (let i = 0; i < maxParticles; i++) {
        if (sparkData.current[i].life <= 0) {
          const angle = Math.random() * Math.PI * 2
          const radius = Math.random() * 0.2
          posAttr.setXYZ(i, Math.cos(angle) * radius, 0.5 + Math.random() * 0.3, Math.sin(angle) * radius)
          const s = sparkData.current[i]
          s.velocity.set(
            (Math.random() - 0.5) * 1.5,
            1.5 + Math.random() * 2,
            (Math.random() - 0.5) * 1.5,
          )
          s.life = 0.8 + Math.random() * 1.2
          s.maxLife = s.life
          break
        }
      }
    }

    posAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#ffdd66"
        size={0.08}
        transparent
        opacity={0.95}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
