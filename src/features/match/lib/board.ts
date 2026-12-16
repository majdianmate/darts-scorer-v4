import type { Mult, OutMode } from './visit-input'

/** Darts tábla geometria és találat-számítás (tiszta függvények). A tábla sugara = 1, a közép (0, 0), az y lefelé nő. */

export const SEGMENTS = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
] as const
export const RINGS = {
  bull: 0.037,
  outerBull: 0.094,
  tripleIn: 0.58,
  tripleOut: 0.63,
  doubleIn: 0.94,
  doubleOut: 1,
} as const
/** A tábla körüli, kattintható "fal" fél-mérete (a tábla sugarában): ami ide esik, az mellé dobás. */
export const WALL = 1.45

export type BoardRing = 'S' | 'D' | 'T' | 'SB' | 'DB' | 'MISS'
export type AimRing = Exclude<BoardRing, 'MISS'>

export interface BoardHit {
  ring: BoardRing
  number: number | null
  value: number
}
export interface AimTarget {
  ring: AimRing
  number: number | null
}
export interface BoardAim extends AimTarget {
  x: number
  y: number
}
export interface BoardDart extends BoardHit {
  /** A nyíl nyers helye; a gyors "Miss" gombnál nincs. */
  x: number | null
  y: number | null
}

/** A pont alatti szelet indexe a SEGMENTS-ben. */
export function segmentIndexAt(x: number, y: number): number {
  const deg = ((Math.atan2(x, -y) * 180) / Math.PI + 369) % 360
  return Math.floor(deg / 18) % 20
}
const segmentAt = (x: number, y: number): number =>
  SEGMENTS.at(segmentIndexAt(x, y)) ?? 20

export function makeHit(ring: BoardRing, number: number | null): BoardHit {
  if (ring === 'MISS') return { ring, number: null, value: 0 }
  if (ring === 'SB') return { ring, number: null, value: 25 }
  if (ring === 'DB') return { ring, number: null, value: 50 }
  const n = number ?? 0
  return {
    ring,
    number: n,
    value: n * (ring === 'T' ? 3 : ring === 'D' ? 2 : 1),
  }
}

/** A pont alatti gyűrű és szelet; a dupla gyűrűn kívül minden mellé dobás. */
export function hitAt(x: number, y: number): BoardHit {
  const r = Math.hypot(x, y)
  if (r <= RINGS.bull) return makeHit('DB', null)
  if (r <= RINGS.outerBull) return makeHit('SB', null)
  if (r > RINGS.doubleOut) return makeHit('MISS', null)
  const n = segmentAt(x, y)
  if (r >= RINGS.doubleIn) return makeHit('D', n)
  if (r >= RINGS.tripleIn && r <= RINGS.tripleOut) return makeHit('T', n)
  return makeHit('S', n)
}

export function hitLabel(h: BoardHit): string {
  if (h.ring === 'MISS') return 'MISS'
  if (h.ring === 'SB') return '25'
  if (h.ring === 'DB') return '50'
  return `${h.ring}${h.number}`
}

export function aimLabel(a: AimTarget): string {
  if (a.ring === 'DB') return 'Bull'
  if (a.ring === 'SB') return '25'
  return `${a.ring}${a.number}`
}

/** Egy célpont közepe (ide kerül a célkereszt). */
export function targetPoint(t: AimTarget): { x: number; y: number } {
  if (t.ring === 'DB') return { x: 0, y: 0 }
  if (t.ring === 'SB') return { x: 0, y: -(RINGS.bull + RINGS.outerBull) / 2 }
  const i = Math.max(
    0,
    SEGMENTS.findIndex((s) => s === t.number),
  )
  const a = (i * 18 * Math.PI) / 180
  const r =
    t.ring === 'T'
      ? (RINGS.tripleIn + RINGS.tripleOut) / 2
      : t.ring === 'D'
        ? (RINGS.doubleIn + RINGS.doubleOut) / 2
        : (RINGS.tripleOut + RINGS.doubleIn) / 2
  return { x: r * Math.sin(a), y: -r * Math.cos(a) }
}

export function aimAt(t: AimTarget): BoardAim {
  return { ring: t.ring, number: t.number, ...targetPoint(t) }
}

/** A kattintás a legközelebbi célpontra ugrik; a táblán kívüli az adott szelet duplájára. */
export function snapAim(x: number, y: number): BoardAim {
  const h = hitAt(x, y)
  if (h.ring === 'MISS') return aimAt({ ring: 'D', number: segmentAt(x, y) })
  return aimAt({ ring: h.ring, number: h.number })
}

/** Az (érték, szorzó) pár, ahogy a meglévő beviteli módok tárolják: 25 = külső bull, dupla 25 = bull, 0 = mellé. */
export function toValueMult(h: BoardHit | AimTarget): {
  value: number
  mult: Mult
} {
  if (h.ring === 'MISS') return { value: 0, mult: 'S' }
  if (h.ring === 'SB') return { value: 25, mult: 'S' }
  if (h.ring === 'DB') return { value: 25, mult: 'D' }
  return {
    value: h.number ?? 0,
    mult: h.ring === 'T' ? 'T' : h.ring === 'D' ? 'D' : 'S',
  }
}

export const DEFAULT_AIMS: AimTarget[] = [
  { ring: 'T', number: 20 },
  { ring: 'T', number: 19 },
  { ring: 'DB', number: null },
  { ring: 'D', number: 16 },
  { ring: 'D', number: 8 },
]

/** A legutóbbi célok elöl, különbözőek, legfeljebb öt. */
export function pushRecentAims(
  list: readonly AimTarget[],
  used: readonly AimTarget[],
): AimTarget[] {
  const out: AimTarget[] = []
  for (const a of [...[...used].reverse(), ...list]) {
    if (out.length >= 5) break
    if (!out.some((o) => o.ring === a.ring && o.number === a.number))
      out.push({ ring: a.ring, number: a.number })
  }
  return out
}

export type { OutMode }
