import { create } from 'zustand'

export type ColorEffectType = 'salt' | 'pine' | 'driftwood'

export interface ColorEffect {
  id: number
  type: ColorEffectType
  startTime: number
  duration: number
  strength: number
}

interface CampfireState {
  fireIntensity: number
  isSoundOn: boolean
  lastWoodTime: number
  colorEffects: ColorEffect[]
  addWood: () => void
  decreaseFire: (delta: number) => void
  toggleSound: () => void
  addColorEffect: (type: ColorEffectType) => void
  cleanupExpiredEffects: (now: number) => void
}

let effectIdCounter = 0

export const useCampfireStore = create<CampfireState>((set) => ({
  fireIntensity: 70,
  isSoundOn: true,
  lastWoodTime: performance.now(),
  colorEffects: [],
  addWood: () =>
    set((state) => ({
      fireIntensity: Math.min(100, state.fireIntensity + 35),
      lastWoodTime: performance.now(),
    })),
  decreaseFire: (delta) =>
    set((state) => ({
      fireIntensity: Math.max(5, state.fireIntensity - delta),
    })),
  toggleSound: () =>
    set((state) => ({
      isSoundOn: !state.isSoundOn,
    })),
  addColorEffect: (type) => {
    const now = performance.now()
    const durations: Record<ColorEffectType, number> = {
      salt: 3500,
      pine: 5000,
      driftwood: 7000,
    }
    const strengths: Record<ColorEffectType, number> = {
      salt: 1.0,
      pine: 0.85,
      driftwood: 0.75,
    }
    set((state) => ({
      colorEffects: [
        ...state.colorEffects,
        {
          id: ++effectIdCounter,
          type,
          startTime: now,
          duration: durations[type],
          strength: strengths[type],
        },
      ],
    }))
  },
  cleanupExpiredEffects: (now) =>
    set((state) => ({
      colorEffects: state.colorEffects.filter(
        (e) => now - e.startTime < e.duration,
      ),
    })),
}))
