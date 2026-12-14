import { useSyncExternalStore } from 'react'

/** A hangok lejátszása: egy közös helyen, hogy a némítás és a hangerő mindenhol egyformán működjön. */

const KEY = 'darts:sound-muted'
/** Az összes hang hangereje (a fájlok egymáshoz normalizálva vannak). */
const VOLUME = 0.7

const read = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false // szerveren / tiltott tárolónál nincs némítás
  }
}

let muted = read()
const listeners = new Set<() => void>()

export const isMuted = (): boolean => muted

export function setMuted(value: boolean): void {
  muted = value
  try {
    localStorage.setItem(KEY, value ? '1' : '0')
  } catch {
    /* a némítás ilyenkor csak az oldal bezárásáig él */
  }
  listeners.forEach((l) => l())
}

/** A némítás állapota a komponensekhez (a szerveren mindig "nincs némítva", hogy a hydration egyezzen). */
export function useSoundMuted(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => muted,
    () => false,
  )
}

const cache = new Map<string, HTMLAudioElement>()

function base(url: string): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null
  let a = cache.get(url)
  if (!a) {
    a = new Audio(url)
    a.preload = 'auto'
    cache.set(url, a)
  }
  return a
}

/** Előtölti a hangot, hogy az első lejátszás se késsen. */
export function preloadSound(url: string): void {
  base(url)?.load()
}

/**
 * Lejátssza a hangot. Némítva nem szól, kivéve a `force`-t (a shop "Listen" gombja: a felhasználó kifejezetten kérte).
 * Gyors egymás utáni dobásoknál a hangok átfedhetnek (a lejátszás egy másolaton megy). A böngésző tiltását elnyeli.
 */
export function playSound(url: string, opts: { force?: boolean } = {}): void {
  if (muted && !opts.force) return
  const a = base(url)
  if (!a) return
  const node = a.cloneNode() as HTMLAudioElement
  node.volume = VOLUME
  void node.play().catch(() => undefined)
}
