import type { Market } from '#/features/predictions/lib/sim/markets'
import { decodeScore, metricsFor } from '../claim'
import type { Metric, Op, SubjectKind } from '../claim'

/** Mire szól az állítás: az A (első csapat / játékos), a B, vagy az egész meccs. */
export type Side = 'A' | 'B' | 'MATCH'

export interface ClaimSpec {
  metric: Metric
  side: Side
  op: Op | null
  line: number | null
  /** Csapatos meccsen a játékos helye (az A csapat játékosai, majd a B csapaté); az egy az egy elleni meccsen nincs. */
  slot?: number
}

/**
 * Mit tud a meccsre a modell:
 *  - full: kör szintű szimuláció (X01, double out, 1 az 1 ellen, legek): minden piac;
 *  - legs: csak a legek (más szabály vagy csapatos meccs): győztes, megnyert legek, leg-eredmény;
 *  - winner: csak a győztes (pl. szetes meccs, más játékmód);
 *  - none: nincs fogadás (nem két csapatos meccs).
 */
export type Support = 'full' | 'legs' | 'winner' | 'none'

const LEG_METRICS: Metric[] = ['WINNER', 'FINAL_LEGS', 'FINAL_SCORE']

/** A támogatási szintnek megfelelő metrikák egy alanyhoz. */
export function offeredMetrics(support: Support, kind: SubjectKind, teamSize: number): Metric[] {
  const all = metricsFor(kind, teamSize)
  if (support === 'full') return all
  if (support === 'legs') return all.filter((m) => LEG_METRICS.includes(m))
  if (support === 'winner') return all.filter((m) => m === 'WINNER')
  return []
}

/** Az állítás a szimuláció piaca (null: nincs hozzá piac, pl. régi metrika). */
export function toSimMarket(spec: ClaimSpec): Market | null {
  // A csapatos meccs játékos-piacánál a játékos saját tára az "A" hely
  const subject = spec.slot !== undefined ? 'A' : spec.side === 'A' ? 'A' : spec.side === 'B' ? 'B' : 'match'
  const op: Op = spec.op ?? '='
  const x = spec.line ?? 0
  const player = spec.side !== 'MATCH'
  switch (spec.metric) {
    case 'WINNER':
      return player ? { kind: 'winner', subject, op, x: 0, y: 0 } : null
    case 'FINAL_LEGS':
      return player && spec.line !== null ? { kind: 'legsWon', subject, op, x, y: 0 } : null
    case 'FINAL_SCORE': {
      if (spec.line === null) return null
      const [a, b] = decodeScore(spec.line)
      return { kind: 'legScore', subject: 'match', op: '=', x: a, y: b }
    }
    case 'HIGHEST_CHECKOUT':
      return spec.line !== null ? { kind: 'highestCheckout', subject, op, x, y: 0 } : null
    case 'ANY_CHECKOUT':
      return player && spec.line !== null ? { kind: 'anyCheckout', subject, op, x, y: 0 } : null
    case 'HIGHEST_VISIT':
      return spec.line !== null ? { kind: 'highestVisit', subject, op, x, y: 0 } : null
    case 'AVERAGE':
      return player && spec.line !== null ? { kind: 'average', subject, op, x, y: 0 } : null
    case 'DARTS_THROWN':
      return spec.line !== null ? { kind: 'dartsThrown', subject, op, x, y: 0 } : null
    case 'HAS_180':
      return { kind: 'highestVisit', subject, op: '>=', x: 180, y: 0 }
    default:
      return null
  }
}

/** A statisztikai (játékos-előélet kellő) piacok; a győztes és a legek nem. */
export const isStatMetric = (m: Metric): boolean => !LEG_METRICS.includes(m)
