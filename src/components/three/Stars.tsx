import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Stars() {
  const starsRef = useRef<THREE.Points>(null)
  const starCount = 800

  const [positions, sizes] = useMemo(() => {
    const pos = new Float32Array(starCount * 3)
    const sz = new Float32Array(starCount)
    for (let i = 0; i < starCount; i++) {
      const radius = 40 + Math.random() * 30
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.7 + 5
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
      sz[i] = 0.5 + Math.random() * 1.5
    }
    return [pos, sz]
  }, [])

  useFrame((state) => {
    if (!starsRef.current) return
    starsRef.current.rotation.y = state.clock.elapsedTime * 0.005
    const positions = starsRef.current.geometry.attributes.position as THREE.BufferAttribute
    const sizes = starsRef.current.geometry.attributes.size as THREE.BufferAttribute
    for (let i = 0; i < starCount; i++) {
      const twinkle = 0.7 + Math.sin(state.clock.elapsedTime * 2 + i * 0.5) * 0.3
      sizes.setX(i, (0.5 + (i % 3) * 0.5) * twinkle)
    }
    sizes.needsUpdate = true
    positions.needsUpdate = true
  })

  return (
    <points ref={starsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.15}
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
