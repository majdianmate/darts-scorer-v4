import { useRef, type PointerEvent } from 'react'

const reduced = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reduceMotion === 'true')

/**
 * 3D dőlés + fénycsík egérmozgásra. NINCS React-állapot: a pozíciót CSS változókba írjuk (`--rx --ry --gx --px --py`),
 * rAF-fal egyszer képkockánként, így nem renderel újra semmit. Csak egérrel (érintésnél és mozgáscsökkentésnél kikapcsolt).
 * A hatást a `.shop-card` / `.shop-streak` / `.shop-parallax` CSS rajzolja.
 */
export function useTilt<T extends HTMLElement>(max = 7) {
  const ref = useRef<T>(null)
  const frame = useRef(0)
  /** A kártya nyugalmi helye belépéskor (a megdőlt elem saját mérete torzítana). */
  const box = useRef<DOMRect | null>(null)

  const reset = () => {
    cancelAnimationFrame(frame.current)
    const el = ref.current
    if (!el) return
    delete el.dataset.tilting
    for (const v of ['--rx', '--ry', '--gx', '--px', '--py']) el.style.removeProperty(v)
  }

  return {
    ref,
    onPointerEnter: (e: PointerEvent<T>) => {
      if (e.pointerType !== 'mouse' || reduced() || !ref.current) return
      box.current = ref.current.getBoundingClientRect()
      ref.current.dataset.tilting = 'true'
    },
    onPointerMove: (e: PointerEvent<T>) => {
      const el = ref.current
      const r = box.current
      if (e.pointerType !== 'mouse' || !el || !r || reduced()) return
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${((x - 0.5) * 2 * max).toFixed(2)}deg`)
        el.style.setProperty('--rx', `${(-(y - 0.5) * 2 * max).toFixed(2)}deg`)
        el.style.setProperty('--gx', String(Math.round(x * 100)))
        // az előnézet a dőléssel ellentétesen enyhén elcsúszik: mélység-érzet
        el.style.setProperty('--px', `${((0.5 - x) * 12).toFixed(1)}px`)
        el.style.setProperty('--py', `${((0.5 - y) * 8).toFixed(1)}px`)
      })
    },
    onPointerLeave: reset,
  }
}
