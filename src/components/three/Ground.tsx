import { useRef, useMemo } from 'react'
import * as THREE from 'three'

export function Ground() {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(60, 60, 80, 80)
    const positions = geo.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const y = positions.getY(i)
      const noise = (Math.sin(x * 0.3) + Math.cos(y * 0.3)) * 0.15 + Math.random() * 0.1
      positions.setZ(i, noise)
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <primitive object={geometry} attach="geometry" />
      <meshStandardMaterial
        color="#1a2f1a"
        roughness={0.95}
        metalness={0.05}
      />
    </mesh>
  )
}
