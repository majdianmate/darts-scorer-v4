import { useEffect, useSyncExternalStore } from 'react'

export interface Sticker { text: string; tone: 'orange' | 'smoke' | 'turq'; pos: 'tl' | 'br' }
export interface Poster { word: string; headline: string; stickers: Sticker[] }

let override: Poster | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const usePosterOverride = () => useSyncExternalStore(subscribe, () => override, () => null)

/** Egy oldal felülírhatja a plakát feliratait (pl. onboarding lépésszám, "check your inbox"). */
export function usePoster(poster: Poster | null) {
  const key = poster ? JSON.stringify(poster) : ''
  useEffect(() => {
    override = poster
    emit()
    return () => { override = null; emit() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
