import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCampfireStore, ColorEffect } from '@/store/campfire'

const SALT_COLOR = new THREE.Color(1.0, 0.95, 0.5)
const PINE_COLOR = new THREE.Color(0.35, 1.0, 0.8)
const DRIFTWOOD_COLOR = new THREE.Color(0.75, 0.55, 1.0)

const tmpLightColor = new THREE.Color()
const tmpEffectLight = new THREE.Color()

function computeLightEffects(effects: ColorEffect[], now: number) {
  let totalBlend = 0
  tmpEffectLight.setRGB(0, 0, 0)

  for (const eff of effects) {
    const age = now - eff.startTime
    if (age >= eff.duration) continue

    const t = age / eff.duration
    const envelope =
      t < 0.12
        ? t / 0.12
        : Math.max(0, 1 - (t - 0.12) / 0.88)

    const lightStrength = 0.6
    const b = envelope * eff.strength * lightStrength
    if (b <= 0) continue

    const src =
      eff.type === 'salt' ? SALT_COLOR :
      eff.type === 'pine' ? PINE_COLOR : DRIFTWOOD_COLOR

    tmpEffectLight.r += src.r * b
    tmpEffectLight.g += src.g * b
    tmpEffectLight.b += src.b * b
    totalBlend += b
  }

  return { blend: Math.min(1, totalBlend) }
}

export function FireLight() {
  const lightRef = useRef<THREE.PointLight>(null)
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)
  const colorEffects = useCampfireStore((s) => s.colorEffects)

  useFrame((state) => {
    if (!lightRef.current) return
    const now = performance.now()
    const intensity = fireIntensity / 100
    const flicker = 0.85 + Math.sin(state.clock.elapsedTime * 12) * 0.1 + Math.sin(state.clock.elapsedTime * 7.3) * 0.05
    lightRef.current.intensity = (1.2 + intensity * 1.8) * flicker
    lightRef.current.distance = 8 + intensity * 6

    const baseR = 1
    const baseG = 0.45 + intensity * 0.15
    const baseB = 0.08 + intensity * 0.05

    const { blend } = computeLightEffects(colorEffects, now)

    if (blend > 0) {
      const norm = Math.max(0.001, blend)
      const effR = tmpEffectLight.r / norm
      const effG = tmpEffectLight.g / norm
      const effB = tmpEffectLight.b / norm
      tmpLightColor.setRGB(
        baseR * (1 - blend) + effR * blend,
        baseG * (1 - blend) + effG * blend,
        baseB * (1 - blend) + effB * blend,
      )
      lightRef.current.color.copy(tmpLightColor)

      const colorBoost = 1 + blend * 0.25
      lightRef.current.intensity *= colorBoost
    } else {
      lightRef.current.color.setRGB(baseR, baseG, baseB)
    }
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0.8, 0]}
      castShadow
      shadow-mapSize-width={512}
      shadow-mapSize-height={512}
      shadow-camera-near={0.1}
      shadow-camera-far={20}
      decay={2}
    />
  )
}
