import { Volume2, VolumeX } from 'lucide-react'
import { useCampfireStore } from '@/store/campfire'

export function SoundToggle() {
  const isSoundOn = useCampfireStore((s) => s.isSoundOn)
  const toggleSound = useCampfireStore((s) => s.toggleSound)

  return (
    <button
      onClick={toggleSound}
      className="absolute top-6 right-6 z-20 flex items-center justify-center w-12 h-12 rounded-full backdrop-blur-md bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-110 active:scale-95"
      style={{
        boxShadow: isSoundOn ? '0 0 20px rgba(255, 150, 50, 0.3)' : 'none',
      }}
    >
      {isSoundOn ? (
        <Volume2 className="w-5 h-5 text-orange-300" />
      ) : (
        <VolumeX className="w-5 h-5 text-gray-400" />
      )}
    </button>
  )
}
