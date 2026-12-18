import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'
import { useReduceMotion } from './reduce-motion'

/** Egy szám, ami a régi értékről az újra "pörög" (az első megjelenéskor a `from`-ról indul, ha megadták). */
export function useCountUp(value: number, opts: { from?: number; duration?: number; delay?: number } = {}): number {
  const reduce = useReduceMotion()
  const [shown, setShown] = useState(opts.from ?? value)
  const last = useRef(opts.from ?? value)
  useEffect(() => {
    if (reduce) {
      last.current = value
      setShown(value)
      return
    }
    const controls = animate(last.current, value, {
      duration: opts.duration ?? 0.8,
      delay: opts.delay ?? 0,
      ease: 'easeOut',
      onUpdate: (v) => {
        last.current = v
        setShown(Math.round(v))
      },
    })
    return () => controls.stop()
    // csak az érték változására indul újra
  }, [value, reduce])
  return shown
}

export function CountUp({ value, format = (n) => n.toLocaleString('en-US'), ...opts }: { value: number; format?: (n: number) => string; from?: number; duration?: number; delay?: number }) {
  return <>{format(useCountUp(value, opts))}</>
}
