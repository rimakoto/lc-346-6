import { useEffect, useState } from 'react'

export function HintText() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
    }, 7500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`absolute left-6 z-20 transition-opacity duration-1000 ${
        visible ? 'opacity-80' : 'opacity-0 pointer-events-none'
      }`}
      style={{ bottom: '15rem' }}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md bg-black/30 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          <span className="text-sm text-orange-100/90 font-light tracking-wide">
            点击画面添加木柴
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md bg-black/30 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-purple-400/80 animate-pulse" />
          <span className="text-sm text-orange-100/90 font-light tracking-wide">
            右下按钮投入物品，改变火焰颜色
          </span>
        </div>
      </div>
    </div>
  )
}
