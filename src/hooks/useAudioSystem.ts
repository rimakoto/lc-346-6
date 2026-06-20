import { useEffect, useRef } from 'react'
import { useCampfireStore } from '@/store/campfire'

type AudioContextCtor = typeof window.AudioContext extends undefined
  ? never
  : typeof window.AudioContext

function createWhiteNoise(ctx: AudioContext, duration: number) {
  const bufferSize = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

function createBrownNoise(ctx: AudioContext, duration: number) {
  const bufferSize = ctx.sampleRate * duration
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    data[i] = (lastOut + 0.02 * white) / 1.02
    lastOut = data[i]
    data[i] *= 3.5
  }
  return buffer
}

function createClick(
  ctx: AudioContext,
  destination: AudioNode,
  volume: number,
  freqRange: [number, number] = [800, 4000],
  duration: number = 0.05,
) {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const filter = ctx.createBiquadFilter()

  filter.type = 'bandpass'
  filter.frequency.value = freqRange[0] + Math.random() * (freqRange[1] - freqRange[0])
  filter.Q.value = 2 + Math.random() * 5

  osc.type = 'triangle'
  osc.frequency.setValueAtTime(filter.frequency.value * 2, now)
  osc.frequency.exponentialRampToValueAtTime(filter.frequency.value * 0.5, now + duration)

  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(filter)
  filter.connect(gain)
  gain.connect(destination)

  osc.start(now)
  osc.stop(now + duration + 0.02)
}

function createNoiseClick(
  ctx: AudioContext,
  destination: AudioNode,
  volume: number,
  duration: number = 0.08,
) {
  const now = ctx.currentTime
  const noiseBuf = createWhiteNoise(ctx, duration)
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf

  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = 1500 + Math.random() * 2000

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  src.connect(filter)
  filter.connect(gain)
  gain.connect(destination)
  src.start(now)
}

export function useAudioSystem() {
  const audioContextRef = useRef<AudioContext | null>(null)

  const cricketOscRef = useRef<OscillatorNode | null>(null)
  const cricketGainRef = useRef<GainNode | null>(null)

  const crackleNoiseRef = useRef<AudioBufferSourceNode | null>(null)
  const crackleGainRef = useRef<GainNode | null>(null)
  const crackleFilterRef = useRef<BiquadFilterNode | null>(null)

  const roarNoiseRef = useRef<AudioBufferSourceNode | null>(null)
  const roarGainRef = useRef<GainNode | null>(null)
  const roarFilterRef = useRef<BiquadFilterNode | null>(null)
  const roarLfoRef = useRef<OscillatorNode | null>(null)
  const roarLfoGainRef = useRef<GainNode | null>(null)

  const emberClickIntervalRef = useRef<number | null>(null)
  const addWoodClickIntervalRef = useRef<number | null>(null)

  const isSoundOn = useCampfireStore((s) => s.isSoundOn)
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)
  const lastWoodTime = useCampfireStore((s) => s.lastWoodTime)

  useEffect(() => {
    const initAudio = () => {
      if (audioContextRef.current) return
      const AudioCtx = (window.AudioContext
        ?? (window as unknown as { webkitAudioContext: AudioContextCtor }).webkitAudioContext) as AudioContextCtor
      audioContextRef.current = new AudioCtx()
      const ctx = audioContextRef.current

      const cricketGain = ctx.createGain()
      cricketGain.gain.value = 0
      cricketGain.connect(ctx.destination)
      cricketGainRef.current = cricketGain

      const lfo = ctx.createOscillator()
      lfo.frequency.value = 4
      const lfoGain = ctx.createGain()
      lfoGain.gain.value = 0.04
      lfo.connect(lfoGain)
      lfoGain.connect(cricketGain.gain)

      const cricketOsc = ctx.createOscillator()
      cricketOsc.type = 'triangle'
      cricketOsc.frequency.value = 4500
      cricketOsc.connect(cricketGain)
      cricketOscRef.current = cricketOsc

      cricketOsc.start()
      lfo.start()

      const crackleBuffer = createWhiteNoise(ctx, 12)
      const crackleNoise = ctx.createBufferSource()
      crackleNoise.buffer = crackleBuffer
      crackleNoise.loop = true

      const crackleFilter = ctx.createBiquadFilter()
      crackleFilter.type = 'highpass'
      crackleFilter.frequency.value = 1800
      crackleFilter.Q.value = 0.7

      const crackleGain = ctx.createGain()
      crackleGain.gain.value = 0

      crackleNoise.connect(crackleFilter)
      crackleFilter.connect(crackleGain)
      crackleGain.connect(ctx.destination)
      crackleNoise.start()
      crackleNoiseRef.current = crackleNoise
      crackleGainRef.current = crackleGain
      crackleFilterRef.current = crackleFilter

      const roarBuffer = createBrownNoise(ctx, 12)
      const roarNoise = ctx.createBufferSource()
      roarNoise.buffer = roarBuffer
      roarNoise.loop = true

      const roarFilter = ctx.createBiquadFilter()
      roarFilter.type = 'lowpass'
      roarFilter.frequency.value = 500
      roarFilter.Q.value = 0.8

      const roarGain = ctx.createGain()
      roarGain.gain.value = 0

      const roarLfo = ctx.createOscillator()
      roarLfo.frequency.value = 2.5
      const roarLfoGain = ctx.createGain()
      roarLfoGain.gain.value = 0.05
      roarLfo.connect(roarLfoGain)
      roarLfoGain.connect(roarGain.gain)

      roarNoise.connect(roarFilter)
      roarFilter.connect(roarGain)
      roarGain.connect(ctx.destination)
      roarNoise.start()
      roarLfo.start()
      roarNoiseRef.current = roarNoise
      roarGainRef.current = roarGain
      roarFilterRef.current = roarFilter
      roarLfoRef.current = roarLfo
      roarLfoGainRef.current = roarLfoGain
    }

    const handleInteraction = () => {
      initAudio()
      window.removeEventListener('click', handleInteraction)
      window.removeEventListener('keydown', handleInteraction)
      window.removeEventListener('touchstart', handleInteraction)
    }

    window.addEventListener('click', handleInteraction)
    window.addEventListener('keydown', handleInteraction)
    window.addEventListener('touchstart', handleInteraction)

    return () => {
      window.removeEventListener('click', handleInteraction)
      window.removeEventListener('keydown', handleInteraction)
      window.removeEventListener('touchstart', handleInteraction)
      if (emberClickIntervalRef.current) {
        window.clearInterval(emberClickIntervalRef.current)
      }
      if (addWoodClickIntervalRef.current) {
        window.clearInterval(addWoodClickIntervalRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  useEffect(() => {
    if (!audioContextRef.current) return
    const ctx = audioContextRef.current

    if (isSoundOn && ctx.state === 'suspended') {
      ctx.resume()
    }

    const intensity = fireIntensity / 100
    const now = ctx.currentTime

    const timeSinceWood = performance.now() - lastWoodTime
    const justAddedFactor = Math.max(0, 1 - timeSinceWood / 8000)
    const justAddedCurve = justAddedFactor * justAddedFactor

    const crackleBase = intensity * 0.10
    const crackleFromWood = justAddedCurve * 0.18
    const targetCrackleGain = isSoundOn ? crackleBase + crackleFromWood : 0

    const roarBase = Math.max(0, (intensity - 0.15)) * 0.22
    const roarSuppressWood = 1 - justAddedCurve * 0.35
    const targetRoarGain = isSoundOn ? roarBase * roarSuppressWood : 0

    const targetCrackleFreq = 1800 + intensity * 1200 + justAddedCurve * 1500
    const targetRoarFreq = 350 + intensity * 550

    if (cricketGainRef.current) {
      cricketGainRef.current.gain.setTargetAtTime(isSoundOn ? 0.06 : 0, now, 0.5)
    }
    if (crackleGainRef.current) {
      crackleGainRef.current.gain.setTargetAtTime(targetCrackleGain, now, 0.6)
    }
    if (crackleFilterRef.current) {
      crackleFilterRef.current.frequency.setTargetAtTime(targetCrackleFreq, now, 0.8)
    }
    if (roarGainRef.current) {
      roarGainRef.current.gain.setTargetAtTime(targetRoarGain, now, 1.0)
    }
    if (roarFilterRef.current) {
      roarFilterRef.current.frequency.setTargetAtTime(targetRoarFreq, now, 1.2)
    }
    if (roarLfoGainRef.current) {
      roarLfoGainRef.current.gain.setTargetAtTime(isSoundOn ? 0.03 + intensity * 0.05 : 0, now, 0.8)
    }

    if (roarLfoRef.current) {
      roarLfoRef.current.frequency.setTargetAtTime(
        1.5 + intensity * 3 + Math.sin(now) * 0.5,
        now,
        1.5,
      )
    }
  }, [isSoundOn, fireIntensity, lastWoodTime])

  useEffect(() => {
    if (!audioContextRef.current || !isSoundOn) {
      if (emberClickIntervalRef.current) {
        window.clearInterval(emberClickIntervalRef.current)
        emberClickIntervalRef.current = null
      }
      if (addWoodClickIntervalRef.current) {
        window.clearInterval(addWoodClickIntervalRef.current)
        addWoodClickIntervalRef.current = null
      }
      return
    }

    const intensity = fireIntensity / 100
    const dyingFactor = intensity < 0.25 ? 1 - intensity / 0.25 : 0

    if (emberClickIntervalRef.current) {
      window.clearInterval(emberClickIntervalRef.current)
    }

    if (dyingFactor > 0.1) {
      const baseInterval = 4000
      const interval = baseInterval / (0.3 + dyingFactor * 0.9)
      emberClickIntervalRef.current = window.setInterval(() => {
        if (!audioContextRef.current) return
        const acx = audioContextRef.current
        const vol = 0.08 + Math.random() * 0.12 * dyingFactor
        const soundOn = useCampfireStore.getState().isSoundOn
        createNoiseClick(acx, acx.destination, vol * (soundOn ? 1 : 0), 0.06 + Math.random() * 0.08)
        if (Math.random() < 0.3) {
          createClick(
            acx,
            acx.destination,
            vol * 0.6 * (soundOn ? 1 : 0),
            [600, 2500],
            0.04 + Math.random() * 0.06,
          )
        }
      }, interval + Math.random() * 2000)
    }

    return () => {
      if (emberClickIntervalRef.current) {
        window.clearInterval(emberClickIntervalRef.current)
        emberClickIntervalRef.current = null
      }
    }
  }, [fireIntensity, isSoundOn])

  useEffect(() => {
    if (!audioContextRef.current || !isSoundOn) {
      if (addWoodClickIntervalRef.current) {
        window.clearInterval(addWoodClickIntervalRef.current)
        addWoodClickIntervalRef.current = null
      }
      return
    }

    const timeSinceWood = performance.now() - lastWoodTime

    if (addWoodClickIntervalRef.current) {
      window.clearInterval(addWoodClickIntervalRef.current)
    }

    if (timeSinceWood < 8000) {
      let count = 0
      const maxClicks = 40
      addWoodClickIntervalRef.current = window.setInterval(() => {
        if (!audioContextRef.current || count > maxClicks) {
          if (addWoodClickIntervalRef.current) {
            window.clearInterval(addWoodClickIntervalRef.current)
            addWoodClickIntervalRef.current = null
          }
          return
        }
        count++
        const acx = audioContextRef.current
        const progress = count / maxClicks
        const envelope = Math.sin(progress * Math.PI)
        const vol = (0.04 + Math.random() * 0.1) * envelope
        const soundOn = useCampfireStore.getState().isSoundOn

        if (Math.random() < 0.6) {
          createNoiseClick(acx, acx.destination, vol * (soundOn ? 1 : 0), 0.03 + Math.random() * 0.07)
        } else {
          createClick(
            acx,
            acx.destination,
            vol * 0.7 * (soundOn ? 1 : 0),
            [1000, 5000],
            0.02 + Math.random() * 0.05,
          )
        }
      }, 150 + Math.random() * 120)
    }

    return () => {
      if (addWoodClickIntervalRef.current) {
        window.clearInterval(addWoodClickIntervalRef.current)
        addWoodClickIntervalRef.current = null
      }
    }
  }, [lastWoodTime, isSoundOn])

  return null
}
