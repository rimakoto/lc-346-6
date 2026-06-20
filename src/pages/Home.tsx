import { useCallback, useRef } from 'react'
import { CampfireScene } from '@/components/three/CampfireScene'
import { SoundToggle } from '@/components/ui/SoundToggle'
import { FireIntensityBar } from '@/components/ui/FireIntensityBar'
import { HintText } from '@/components/ui/HintText'
import { FireItemPalette } from '@/components/ui/FireItemPalette'
import { useAudioSystem } from '@/hooks/useAudioSystem'
import { useCampfireStore } from '@/store/campfire'

export default function Home() {
  useAudioSystem()
  const addWood = useCampfireStore((s) => s.addWood)
  const rippleRef = useRef<HTMLDivElement>(null)

  const handleCanvasClick = useCallback(() => {
    addWood()
    if (rippleRef.current) {
      const ripple = document.createElement('div')
      ripple.className = 'ripple'
      ripple.style.left = `${Math.random() * 80 + 10}%`
      ripple.style.top = `${Math.random() * 60 + 20}%`
      rippleRef.current.appendChild(ripple)
      setTimeout(() => ripple.remove(), 1000)
    }
  }, [addWood])

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0a0e1a] cursor-pointer">
      <CampfireScene onCanvasClick={handleCanvasClick} />

      <div ref={rippleRef} className="absolute inset-0 pointer-events-none z-30 overflow-hidden" />

      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 bg-gradient-to-b from-black/30 via-transparent to-black/40" />

      <div className="absolute top-6 left-6 z-20">
        <h1 className="text-2xl font-light text-orange-100/70 tracking-[0.3em]">
          篝火之夜
        </h1>
        <p className="text-xs text-orange-100/40 mt-1 tracking-wider">
          宁静的营地，温暖的火光
        </p>
      </div>

      <SoundToggle />
      <HintText />
      <FireIntensityBar />
      <FireItemPalette />
    </div>
  )
}
