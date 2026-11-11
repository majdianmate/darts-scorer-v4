import { useCallback, useEffect, useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
const KEY = 'theme'
const EVENT = 'theme-mode-change'

const read = (): ThemeMode => {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system'
  } catch { return 'system' }
}

const apply = (mode: ThemeMode) => {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', cb) }
}

/**
 * Téma-váltó (Light / Dark / System). A választást a localStorage-ben tárolja ("theme"),
 * és a <html> elemre teszi rá a "dark" osztályt. Több komponens is használhatja egyszerre
 * (pl. a Sidebar és a Settings), a változás mindenhol azonnal megjelenik.
 * Ha már van saját téma-megoldásod, ezt a hookot cseréld le arra (visszatérés: [mode, setMode]).
 */
export function useThemeMode(): [ThemeMode, (m: ThemeMode) => void] {
  const mode = useSyncExternalStore(subscribe, read, () => 'system' as ThemeMode)

  const setMode = useCallback((m: ThemeMode) => {
    try { localStorage.setItem(KEY, m) } catch { /* privát mód */ }
    apply(m)
    window.dispatchEvent(new Event(EVENT))
  }, [])

  useEffect(() => {
    apply(mode)
    if (mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => apply('system')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [mode])

  return [mode, setMode]
}
