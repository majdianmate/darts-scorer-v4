import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { animate } from 'motion/react'
import { bump, findTarget } from './target'
import { useReduceMotion } from './reduce-motion'

interface Props {
  /** Innen indulnak (a képernyőn látható doboz). */
  from: DOMRect
  /** Mi repül és hová (a sidebar elem címe, több cím = sorrendben az első látható). Késleltetéssel egymás után indulnak. */
  items: { node: ReactNode; to: string | readonly string[] }[]
  /** Az első elem indulása előtti várakozás (mp). */
  delay?: number
  /** Két elem indulása között (mp). */
  stagger?: number
  /** Egy elem repülési ideje (mp). */
  duration?: number
  onDone: () => void
}

/** Kis tárgyak (érme, tétel) repülnek egy pontról a sidebar elemhez, ott az elem "puffan". Csökkentett mozgásnál csak a puffanás van. */
export function FlyBurst({ from, items, delay = 0, stagger = 0.09, duration = 0.8, onDone }: Props) {
  const reduce = useReduceMotion()
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const cx = from.left + from.width / 2
    const cy = from.top + from.height / 2
    let alive = true
    const timers: number[] = []
    const stops: { stop: () => void }[] = []
    const total = items.length
    items.forEach((it, i) => {
      const t = findTarget(it.to)
      const tr = t?.getBoundingClientRect()
      const tx = tr ? tr.left + tr.width / 2 : cx
      const ty = tr ? tr.top + tr.height / 2 : window.innerHeight + 40
      const el = refs.current[i]
      if (!el) return
      if (reduce) {
        el.style.display = 'none'
        return
      }
      const mid = { x: (tx - cx) * 0.5 + (i % 2 ? 60 : -60), y: (ty - cy) * 0.5 - 90 }
      stops.push(
        animate(
          el,
          { x: [0, mid.x, tx - cx], y: [0, mid.y, ty - cy], scale: [0.6, 1.1, 0.25], opacity: [0, 1, 1, 0], rotate: [0, (i % 2 ? 1 : -1) * 200] },
          { duration, delay: delay + i * stagger, ease: 'easeInOut', times: [0, 0.4, 1] },
        ),
      )
      timers.push(window.setTimeout(() => alive && t && bump(t), (delay + i * stagger + duration * 0.95) * 1000))
    })
    timers.push(window.setTimeout(() => alive && onDone(), ((reduce ? 0.2 : delay + (total - 1) * stagger + duration) + 0.1) * 1000))
    return () => {
      alive = false
      timers.forEach((id) => window.clearTimeout(id))
      stops.forEach((s) => s.stop())
    }
    // egyszer fut le
  }, [])

  return createPortal(
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      {items.map(({ node }, i) => (
        <div
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          className="absolute"
          style={{ left: from.left + from.width / 2, top: from.top + from.height / 2, transform: 'translate(-50%, -50%)', opacity: 0 }}
        >
          {node}
        </div>
      ))}
    </div>,
    document.body,
  )
}
