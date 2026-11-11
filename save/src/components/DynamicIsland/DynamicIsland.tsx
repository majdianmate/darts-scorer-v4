import { useEffect, useRef, useState } from 'react'
import { useIslandStore, type IslandItem } from './store/island.store'

const IDLE = { w: 120, h: 32 } // w-30 x h-8

export default function DynamicIsland() {
  const current = useIslandStore((s) => s.current)
  const close = useIslandStore((s) => s.close)

  // Bezáráskor a régi tartalom még a collapse végéig bent marad
  const [shown, setShown] = useState<IslandItem | null>(current)
  useEffect(() => {
    if (current) { setShown(current); return }
    const t = setTimeout(() => setShown(null), 350)
    return () => clearTimeout(t)
  }, [current])

  // Automatikus bezárás
  useEffect(() => {
    if (!current?.duration) return
    const t = setTimeout(() => close(current.id), current.duration)
    return () => clearTimeout(t)
  }, [current, close])

  // A tartalom valódi méretének mérése
  const inner = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(IDLE)
  useEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [shown?.id])

  const open = !!current
  const w = open ? size.w : IDLE.w
  const h = open ? size.h : IDLE.h

  return (
    <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2">
      <div
        className="overflow-hidden bg-black text-white transition-[width,height,border-radius] duration-500 ease-[cubic-bezier(0.32,1.25,0.5,1)] motion-reduce:transition-none"
        style={{ width: w, height: h, borderRadius: open ? 24 : 16 }}
      >
        {shown && (
          <div
            ref={inner}
            className={`w-max max-w-[calc(100vw-2rem)] px-5 py-3 transition-opacity duration-200 ${open ? 'opacity-100 delay-150' : 'opacity-0'}`}
          >
            {shown.render({ close: () => close(shown.id) })}
          </div>
        )}
      </div>
    </div>
  )
}