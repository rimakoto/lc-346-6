import { useState } from 'react'
import { useCampfireStore, ColorEffectType } from '@/store/campfire'

interface ItemDef {
  type: ColorEffectType
  name: string
  desc: string
  icon: string
  gradient: string
  glow: string
}

const ITEMS: ItemDef[] = [
  {
    type: 'salt',
    name: '一小撮盐',
    desc: '火焰短暂变亮黄',
    icon: '🧂',
    gradient: 'from-yellow-400/70 to-amber-300/50',
    glow: 'rgba(255, 220, 80, 0.5)',
  },
  {
    type: 'pine',
    name: '干松针',
    desc: '冒蓝绿色小火苗',
    icon: '🌲',
    gradient: 'from-teal-400/70 to-emerald-300/50',
    glow: 'rgba(80, 255, 180, 0.45)',
  },
  {
    type: 'driftwood',
    name: '海边浮木',
    desc: '烧出淡紫色边缘',
    icon: '🪵',
    gradient: 'from-purple-400/70 to-violet-300/50',
    glow: 'rgba(160, 120, 255, 0.5)',
  },
]

export function FireItemPalette() {
  const addColorEffect = useCampfireStore((s) => s.addColorEffect)
  const [activeFlash, setActiveFlash] = useState<ColorEffectType | null>(null)

  const handleThrow = (type: ColorEffectType) => {
    addColorEffect(type)
    setActiveFlash(type)
    setTimeout(() => setActiveFlash(null), 350)
  }

  return (
    <div className="absolute bottom-28 right-6 z-20 flex flex-col gap-2.5">
      <div className="self-end mb-1 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/10 text-xs text-orange-100/70 font-light tracking-wide">
        投入火中
      </div>
      {ITEMS.map((item) => (
        <button
          key={item.type}
          onClick={(e) => {
            e.stopPropagation()
            handleThrow(item.type)
          }}
          className={`group relative w-[150px] flex items-center gap-3 px-3 py-2.5 rounded-xl backdrop-blur-md
            bg-gradient-to-r ${item.gradient}
            border border-white/15 transition-all duration-200
            hover:scale-[1.04] hover:-translate-x-1
            active:scale-95
            ${activeFlash === item.type ? 'ring-2 ring-white/60 scale-105' : ''}`}
          style={{
            boxShadow: activeFlash === item.type
              ? `0 0 22px ${item.glow}, inset 0 0 16px rgba(255,255,255,0.15)`
              : `0 4px 18px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)`,
          }}
        >
          <span className="text-xl drop-shadow">{item.icon}</span>
          <div className="flex flex-col items-start">
            <span className="text-[13px] font-medium text-white/95 tracking-wide drop-shadow-sm">
              {item.name}
            </span>
            <span className="text-[10.5px] text-white/65 leading-tight">
              {item.desc}
            </span>
          </div>
          <div
            className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 80% 50%, ${item.glow} 0%, transparent 65%)`,
            }}
          />
        </button>
      ))}
    </div>
  )
}
