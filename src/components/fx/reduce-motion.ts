import { useReducedMotion } from 'motion/react'

/** Igaz, ha a rendszer vagy az app beállítása szerint csökkentett mozgás kell. */
export function useReduceMotion(): boolean {
  const system = useReducedMotion()
  return !!system || (typeof document !== 'undefined' && document.documentElement.dataset.reduceMotion === 'true')
}
