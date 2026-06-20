import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCampfireStore } from '@/store/campfire'

export function WoodLogs() {
  const groupRef = useRef<THREE.Group>(null)
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)

  const logs = useMemo(() => {
    const result: { position: [number, number, number]; rotation: [number, number, number] }[] = []
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2
      result.push({
        position: [
          Math.cos(angle) * 0.4,
          0.1,
          Math.sin(angle) * 0.4,
        ],
        rotation: [Math.PI / 2 + (Math.random() - 0.5) * 0.3, angle + Math.PI / 2, (Math.random() - 0.5) * 0.2],
      })
    }
    return result
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return
    const glowIntensity = fireIntensity / 100
    const flicker = 0.8 + Math.sin(state.clock.elapsedTime * 8) * 0.1 + Math.sin(state.clock.elapsedTime * 13) * 0.05
    groupRef.current.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        const mat = child.material as THREE.MeshStandardMaterial
        const baseColor = new THREE.Color(0.18, 0.1, 0.05)
        const glowColor = new THREE.Color(0.8, 0.3, 0.05)
        mat.emissive = glowColor.clone().multiplyScalar(glowIntensity * flicker * 0.4)
        mat.color = baseColor.clone().lerp(glowColor, glowIntensity * 0.3)
      }
    })
  })

  return (
    <group ref={groupRef}>
      {logs.map((log, i) => (
        <mesh
          key={i}
          position={log.position}
          rotation={log.rotation as unknown as THREE.Euler}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.12, 0.15, 0.9, 8]} />
          <meshStandardMaterial
            color="#2e1a0d"
            roughness={0.95}
            metalness={0.02}
          />
        </mesh>
      ))}
    </group>
  )
}
