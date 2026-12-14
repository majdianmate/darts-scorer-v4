import { useCallback, useSyncExternalStore } from 'react'

const KEY = 'reduce-motion'
const EVENT = 'reduce-motion-change'
const read = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
const subscribe = (cb: () => void) => { window.addEventListener(EVENT, cb); return () => window.removeEventListener(EVENT, cb) }

/** Beállítható mozgáscsökkentés: a <html data-reduce-motion="true"> attribútumot állítja. */
export function useReduceMotion(): [boolean, (v: boolean) => void] {
  const on = useSyncExternalStore(subscribe, read, () => false)
  const set = useCallback((v: boolean) => {
    try { localStorage.setItem(KEY, v ? '1' : '0') } catch { /* privát mód */ }
    document.documentElement.dataset.reduceMotion = String(v)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return [on, set]
}

/** Az oldal betöltésekor visszaállítja a mentett értéket. */
export function applyStoredReduceMotion() {
  document.documentElement.dataset.reduceMotion = String(read())
}
