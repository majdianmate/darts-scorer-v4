import { ALL_DARTS, dartPoints, type Dart } from '../engine/dart'
import type { OutMode } from '../engine/checkout'

/**
 * Javasolt kiszálló-útvonal egy maradékra (a kör nyilai sorrendben), pl. 170 → T20 · T20 · Bull.
 * Nem fix táblázat: a tábla összes nyilából számolódik, az adott kiszálló szabály (double / straight / master) szerint.
 * Szabályok: a legkevesebb nyíl nyer; azonos nyílszámnál a kedvelt kiszálló dupla (D20, D16, D8…), és az előkészítő
 * nyilak a nagy tripláktól indulnak (T20, T19, …), a legnagyobb pont elöl.
 */

/** Kedvelt kiszálló duplák sorrendje (a legjobb elöl). A bull (D25) a legutolsó. */
const DOUBLE_ORDER = [20, 16, 8, 12, 10, 18, 4, 14, 6, 2, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1, 25]

/** Egy nyíl "rossz" volta előkészítő (nem záró) nyílként: kisebb = jobb. */
function setupPenalty(d: Dart): number {
  if (d.value === 25) return d.mult === 'D' ? 28 : 30
  if (d.mult === 'T') return d.value >= 17 ? 20 - d.value : 14 + (20 - d.value)
  if (d.mult === 'S') return 12 + (20 - d.value) * 0.5
  return 60 + (20 - d.value)
}

/** A záró nyíl "rossz" volta: kisebb = jobb. */
function finishPenalty(d: Dart, out: OutMode): number {
  if (out === 'STRAIGHT') return setupPenalty(d)
  const dbl = DOUBLE_ORDER.indexOf(d.value)
  return d.mult === 'D' ? dbl : 40 + (20 - d.value)
}

const isFinisher = (d: Dart, out: OutMode) => out === 'STRAIGHT' || d.mult === 'D' || (out === 'MASTER' && d.mult === 'T')

const REAL_DARTS = ALL_DARTS.filter((d) => d.value > 0)

/** A nyilak az előkészítő sorrendben (a legjobb elöl), hogy az útvonal "nagy → kicsi" legyen. */
const SETUP = [...REAL_DARTS].sort((a, b) => setupPenalty(a) - setupPenalty(b))

const finisherMaps = new Map<OutMode, Map<number, Dart>>()
/** Pontérték → a legjobb záró nyíl, ami ennyit ér. */
function finishersBy(out: OutMode): Map<number, Dart> {
  let m = finisherMaps.get(out)
  if (!m) {
    m = new Map()
    for (const d of REAL_DARTS) {
      if (!isFinisher(d, out)) continue
      const best = m.get(dartPoints(d))
      if (!best || finishPenalty(d, out) < finishPenalty(best, out)) m.set(dartPoints(d), d)
    }
    finisherMaps.set(out, m)
  }
  return m
}

const cache = new Map<string, Dart[] | null>()

/** A javasolt kiszálló nyilak (1–3), vagy `null`, ha a maradékból 3 nyíllal nem lehet kiszállni. */
export function checkoutRoute(remaining: number, out: OutMode): Dart[] | null {
  if (!Number.isInteger(remaining) || remaining < 1 || remaining > 180) return null
  const key = `${out}:${remaining}`
  if (cache.has(key)) return cache.get(key)!
  const fin = finishersBy(out)

  let best: Dart[] | null = null
  let bestCost = Infinity
  const consider = (setup: Dart[], last: Dart) => {
    const cost = setup.reduce((s, d) => s + setupPenalty(d), 0) + finishPenalty(last, out)
    if (cost < bestCost) {
      bestCost = cost
      best = [...setup, last]
    }
  }

  // Legkevesebb nyíllal: 1, majd 2, majd 3 nyíl
  const one = fin.get(remaining)
  if (one) consider([], one)
  if (!best) {
    for (const a of SETUP) {
      const last = fin.get(remaining - dartPoints(a))
      if (last) consider([a], last)
    }
  }
  if (!best) {
    for (let i = 0; i < SETUP.length; i++) {
      for (let j = i; j < SETUP.length; j++) {
        const a = SETUP[i]!
        const b = SETUP[j]!
        const last = fin.get(remaining - dartPoints(a) - dartPoints(b))
        if (last) consider([a, b], last)
      }
    }
  }
  cache.set(key, best)
  return best
}

/** Egy nyíl rövid felirata: T20, D16, 19 (szimpla), Bull, 25. */
export function dartLabel(d: Dart): string {
  if (d.value === 25) return d.mult === 'D' ? 'Bull' : '25'
  return d.mult === 'S' ? String(d.value) : `${d.mult}${d.value}`
}

/** Az útvonal szövege: "T20 · T20 · Bull" (null = nincs kiszálló). */
export const checkoutText = (remaining: number, out: OutMode): string | null => {
  const r = checkoutRoute(remaining, out)
  return r ? r.map(dartLabel).join(' · ') : null
}