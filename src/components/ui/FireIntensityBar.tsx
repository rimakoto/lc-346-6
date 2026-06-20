import { useCampfireStore } from '@/store/campfire'
import { useEffect, useState } from 'react'

export function FireIntensityBar() {
  const fireIntensity = useCampfireStore((s) => s.fireIntensity)
  const [displayIntensity, setDisplayIntensity] = useState(fireIntensity)

  useEffect(() => {
    setDisplayIntensity(fireIntensity)
  }, [fireIntensity])

  const getStatusText = () => {
    if (displayIntensity > 70) return '火焰正旺'
    if (displayIntensity > 40) return '火焰适中'
    if (displayIntensity > 15) return '火焰渐弱'
    return '只剩余烬'
  }

  return (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
      <div className="text-sm text-orange-200/80 font-light tracking-wider">
        {getStatusText()}
      </div>
      <div className="relative w-64 h-3 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${displayIntensity}%`,
            background: `linear-gradient(90deg, 
              rgba(180, 40, 0, ${0.6 + displayIntensity / 200}) 0%, 
              rgba(255, 120, 30, ${0.7 + displayIntensity / 150}) 50%, 
              rgba(255, 220, 80, ${0.8 + displayIntensity / 120}) 100%)`,
            boxShadow: `0 0 ${10 + displayIntensity / 8}px rgba(255, ${100 + displayIntensity}, 50, ${0.3 + displayIntensity / 200})`,
          }}
        />
      </div>
    </div>
  )
}
