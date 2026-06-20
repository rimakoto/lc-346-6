import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCampfireStore, ColorEffect } from '@/store/campfire'

interface ParticleData {
  velocity: THREE.Vector3
  life: number
  maxLife: number
  size: number
  baseColor: THREE.Color
  spawnRadius: number
}

const SALT_COLOR = new THREE.Color(1.0, 0.95, 0.35)
const PINE_COLOR = new THREE.Color(0.25, 0.95, 0.75)
const DRIFTWOOD_COLOR = new THREE.Color(0.65, 0.45, 1.0)

const tmpColor = new THREE.Color()
const effectColor = new THREE.Color()

function computeEffectsBlend(
  effects: ColorEffect[],
  now: number,
  lifeRatio: number,
  spawnRadius: number,
): { blend: number; color: THREE.Color } {
  let totalBlend = 0
  effectColor.setRGB(0, 0, 0)

  for (const eff of effects) {
    const age = now - eff.startTime
    if (age >= eff.duration) continue

    const t = age / eff.duration
    const envelope =
      t < 0.15
        ? t / 0.15
        : Math.max(0, 1 - (t - 0.15) / 0.85)

    let zoneBlend = 1
    if (eff.type === 'driftwood') {
      const edgeFactor = Math.min(1, spawnRadius / 0.3)
      zoneBlend = 0.2 + edgeFactor * 0.8
    } else if (eff.type === 'salt') {
      zoneBlend = 0.7 + lifeRatio * 0.3
    } else if (eff.type === 'pine') {
      zoneBlend = 0.4 + (1 - lifeRatio) * 0.6
    }

    const b = envelope * eff.strength * zoneBlend
    if (b <= 0) continue

    const src =
      eff.type === 'salt' ? SALT_COLOR :
      eff.type === 'pine' ? PINE_COLOR : DRIFTWOOD_COLOR

    effectColor.r += src.r * b
    effectColor.g += src.g * b
    effectColor.b += src.b * b
    totalBlend += b
  }

  return { blend: Math.min(1, totalBlend), color: effectColor }
}

export function FlameParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const particleData = useRef<ParticleData[]>([])
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)
  const colorEffects = useCampfireStore((s) => s.colorEffects)
  const cleanupExpiredEffects = useCampfireStore((s) => s.cleanupExpiredEffects)
  const maxParticles = 200

  const { positions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(maxParticles * 3)
    const col = new Float32Array(maxParticles * 3)
    const sz = new Float32Array(maxParticles)
    for (let i = 0; i < maxParticles; i++) {
      pos[i * 3] = 0
      pos[i * 3 + 1] = -100
      pos[i * 3 + 2] = 0
      col[i * 3] = 1
      col[i * 3 + 1] = 0.5
      col[i * 3 + 2] = 0.1
      sz[i] = 0
      particleData.current.push({
        velocity: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        size: 0,
        baseColor: new THREE.Color(),
        spawnRadius: 0,
      })
    }
    return { positions: pos, colors: col, sizes: sz }
  }, [])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const now = performance.now()
    cleanupExpiredEffects(now)

    const intensity = fireIntensity / 100
    const spawnRate = Math.floor(intensity * 5) + 1
    const geo = pointsRef.current.geometry
    const posAttr = geo.attributes.position as THREE.BufferAttribute
    const colAttr = geo.attributes.color as THREE.BufferAttribute
    const sizeAttr = geo.attributes.size as THREE.BufferAttribute

    for (let i = 0; i < maxParticles; i++) {
      const p = particleData.current[i]
      if (p.life > 0) {
        p.life -= delta
        if (p.life <= 0) {
          posAttr.setXYZ(i, 0, -100, 0)
          sizeAttr.setX(i, 0)
        } else {
          const x = posAttr.getX(i)
          const y = posAttr.getY(i)
          const z = posAttr.getZ(i)
          posAttr.setXYZ(
            i,
            x + p.velocity.x * delta,
            y + p.velocity.y * delta,
            z + p.velocity.z * delta,
          )
          p.velocity.y += delta * 0.5
          p.velocity.x += (Math.random() - 0.5) * delta * 0.3
          p.velocity.z += (Math.random() - 0.5) * delta * 0.3
          const lifeRatio = p.life / p.maxLife
          const flicker = 0.8 + Math.sin(state.clock.elapsedTime * 10 + i) * 0.2
          const finalSize = p.size * lifeRatio * flicker * intensity
          sizeAttr.setX(i, finalSize)

          if (lifeRatio > 0.6) {
            const t = (lifeRatio - 0.6) / 0.4
            tmpColor.setRGB(
              1,
              0.7 + t * 0.25,
              0.2 + t * 0.2,
            )
          } else if (lifeRatio > 0.3) {
            const t = (lifeRatio - 0.3) / 0.3
            tmpColor.setRGB(
              1,
              0.4 + t * 0.3,
              0.05 + t * 0.15,
            )
          } else {
            const t = lifeRatio / 0.3
            tmpColor.setRGB(
              0.55 + t * 0.25,
              0.12 + t * 0.08,
              0.02,
            )
          }

          const { blend, color: effCol } = computeEffectsBlend(
            colorEffects,
            now,
            lifeRatio,
            p.spawnRadius,
          )

          if (blend > 0) {
            const r = tmpColor.r * (1 - blend) + (effCol.r / Math.max(0.001, blend)) * blend
            const g = tmpColor.g * (1 - blend) + (effCol.g / Math.max(0.001, blend)) * blend
            const b = tmpColor.b * (1 - blend) + (effCol.b / Math.max(0.001, blend)) * blend
            const boost = 1 + blend * 0.35
            colAttr.setXYZ(
              i,
              Math.min(1, r * boost),
              Math.min(1, g * boost),
              Math.min(1, b * boost),
            )
          } else {
            colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b)
          }
        }
      }
    }

    for (let s = 0; s < spawnRate; s++) {
      for (let i = 0; i < maxParticles; i++) {
        if (particleData.current[i].life <= 0) {
          const angle = Math.random() * Math.PI * 2
          const radius = Math.random() * 0.35
          const x = Math.cos(angle) * radius
          const z = Math.sin(angle) * radius
          const y = 0.2 + Math.random() * 0.1
          posAttr.setXYZ(i, x, y, z)
          const p = particleData.current[i]
          p.velocity.set(
            (Math.random() - 0.5) * 0.3,
            0.8 + Math.random() * 0.6,
            (Math.random() - 0.5) * 0.3,
          )
          p.life = 0.6 + Math.random() * 0.6
          p.maxLife = p.life
          p.size = 0.3 + Math.random() * 0.3
          p.spawnRadius = radius / 0.35
          colAttr.setXYZ(i, 1, 0.8, 0.3)
          sizeAttr.setX(i, p.size)
          break
        }
      }
    }

    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.45}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
