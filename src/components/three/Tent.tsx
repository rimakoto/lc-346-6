import { useMemo } from 'react'
import * as THREE from 'three'

export function Tent() {
  const polePositions = useMemo(() => {
    return [
      { pos: [-1.3, 0, 2.8] as [number, number, number], rot: [0, 0, -0.35] as [number, number, number] },
      { pos: [1.3, 0, 2.8] as [number, number, number], rot: [0, 0, 0.35] as [number, number, number] },
    ]
  }, [])

  return (
    <group position={[3.5, 0, 1.5]} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.6, 2.2, 4]} />
        <meshStandardMaterial
          color="#6b4226"
          roughness={0.85}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.05, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 4]} />
        <meshStandardMaterial
          color="#3d2616"
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      {polePositions.map((pole, i) => (
        <mesh key={i} position={pole.pos} rotation={pole.rot as unknown as THREE.Euler} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 6]} />
          <meshStandardMaterial color="#2a1810" roughness={0.95} />
        </mesh>
      ))}
    </group>
  )
}
