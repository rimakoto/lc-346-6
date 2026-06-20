import { useMemo } from 'react'
import * as THREE from 'three'

export function Stones() {
  const stones = useMemo(() => {
    const result: { position: [number, number, number]; scale: number; rotation: [number, number, number] }[] = []
    const stoneCount = 14
    for (let i = 0; i < stoneCount; i++) {
      const angle = (i / stoneCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2
      const radius = 1.3 + (Math.random() - 0.5) * 0.25
      result.push({
        position: [
          Math.cos(angle) * radius,
          0.15 + Math.random() * 0.08,
          Math.sin(angle) * radius,
        ],
        scale: 0.25 + Math.random() * 0.2,
        rotation: [Math.random() * 0.5, Math.random() * Math.PI, Math.random() * 0.3],
      })
    }
    return result
  }, [])

  return (
    <group>
      {stones.map((stone, i) => (
        <mesh
          key={i}
          position={stone.position}
          rotation={stone.rotation as unknown as THREE.Euler}
          scale={stone.scale}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#4a4a4a"
            roughness={0.9}
            metalness={0.1}
          />
        </mesh>
      ))}
    </group>
  )
}
