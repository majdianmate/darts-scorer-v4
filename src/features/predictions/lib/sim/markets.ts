import { betaCurve, mixture } from '../curve'
import type { Curve } from '../curve'
import type { Op } from '../checkout/size'
import type { ScenarioStore } from './match'
import type { SimResult } from './run'

export type MarketKind = 'winner' | 'legsWon' | 'legScore' | 'highestCheckout' | 'anyCheckout' | 'highestVisit' | 'average' | 'dartsThrown' | 'checkoutRate'
/** Kire szól a piac: a meccsre, vagy az A / B játékosra. */
export type Subject = 'match' | 'A' | 'B'

/** Egy piac: mit mérünk (kind), kire (subject), és milyen feltétellel (op, x; a leg-eredménynél x és y az A és B legjei). */
export interface Market {
  kind: MarketKind
  subject: Subject
  op: Op
  x: number
  y: number
}

const ALL_OPS: readonly Op[] = ['<', '<=', '=', '>=', '>']

export interface KindInfo {
  label: string
  ops: readonly Op[]
  min: number
  max: number
  step: number
  /** Az érték mértékegysége a felirathoz. */
  unit: string
}

export const KIND_INFO: Record<MarketKind, KindInfo> = {
  winner: { label: 'Wins the match', ops: [], min: 0, max: 0, step: 1, unit: '' },
  legsWon: { label: 'Legs won', ops: ALL_OPS, min: 0, max: 21, step: 1, unit: 'legs' },
  legScore: { label: 'Final leg score', ops: ['='], min: 0, max: 21, step: 1, unit: 'legs' },
  highestCheckout: { label: 'Highest checkout', ops: ALL_OPS, min: 0, max: 170, step: 1, unit: '' },
  anyCheckout: { label: 'At least one checkout', ops: ALL_OPS, min: 2, max: 170, step: 1, unit: '' },
  highestVisit: { label: 'Highest single visit', ops: ALL_OPS, min: 0, max: 180, step: 1, unit: '' },
  // Folytonos érték: az "=" értelmetlen, csak < és > van (a vonalat a ház x.5-nek választja).
  average: { label: '3-dart average', ops: ['<', '>'], min: 0, max: 180, step: 0.5, unit: '' },
  dartsThrown: { label: 'Darts thrown', ops: ALL_OPS, min: 3, max: 3000, step: 1, unit: '' },
  checkoutRate: { label: 'Checkout %', ops: ALL_OPS, min: 0, max: 100, step: 1, unit: '%' },
}

export type SubjectType = 'match' | 'team' | 'player'

/**
 * Mely piacok engedélyezettek. A szabályok:
 *  - egy játékos nyerésére csak akkor van értelme fogadni, ha a "csapata" egyetlen főből áll (különben a csapat nyer, nem ő);
 *  - ha több fős a csapat, a győztes piac a csapaté, a játékosoknál nincs winner;
 *  - a statisztikai piacok (checkout, átlag ...) mindig a játékosokra szólnak, a meccs szintűek a meccsre.
 */
export function marketKinds(subject: SubjectType, teamSize: number): MarketKind[] {
  if (subject === 'match') return ['legScore', 'highestCheckout', 'highestVisit', 'dartsThrown']
  if (subject === 'team') return teamSize >= 2 ? ['winner'] : []
  const stats: MarketKind[] = ['highestCheckout', 'anyCheckout', 'highestVisit', 'average', 'dartsThrown', 'checkoutRate']
  return teamSize === 1 ? ['winner', 'legsWon', ...stats] : stats
}

/** A piac értelmes-e a meccsre: a leg-eredmény érvényes (pontosan az egyik fél nyerte meg a meccset). */
export function isValidMarket(m: Market, legsToWin: number): boolean {
  if (m.kind === 'legScore') return Number.isInteger(m.x) && Number.isInteger(m.y) && ((m.x === legsToWin && m.y >= 0 && m.y < legsToWin) || (m.y === legsToWin && m.x >= 0 && m.x < legsToWin))
  if (m.kind === 'winner' || m.kind === 'legsWon') return m.subject !== 'match' && (m.kind === 'winner' || (Number.isInteger(m.x) && m.x >= 0 && m.x <= 21 && KIND_INFO.legsWon.ops.includes(m.op)))
  const info = KIND_INFO[m.kind]
  return Number.isFinite(m.x) && m.x >= info.min && m.x <= info.max && info.ops.includes(m.op) && (m.subject !== 'match' || ['highestCheckout', 'highestVisit', 'dartsThrown'].includes(m.kind))
}

/** Az érték és a feltétel összevetése; `tol` a tizedes értékek (átlag, százalék) kerekítési tűrése. */
function compare(v: number, op: Op, x: number, tol: number): boolean {
  switch (op) {
    case '<':
      return v < x - tol
    case '<=':
      return v <= x + tol
    case '=':
      return Math.abs(v - x) <= tol
    case '>=':
      return v >= x - tol
    case '>':
      return v > x + tol
  }
}

const player = (subject: Subject) => (subject === 'B' ? 1 : 0)
const higher = (i: number, arr: Int16Array | Int32Array) => Math.max(arr[2 * i] ?? 0, arr[2 * i + 1] ?? 0)

/** Egy szám jellemző a meccsből (null: nincs értelme, pl. 0 nyíl után átlag). Ebből számolnak a feltételek és a javaslatok. */
export function valueOf(kind: MarketKind, subject: Subject, store: ScenarioStore, i: number): number | null {
  const at = 2 * i + player(subject)
  switch (kind) {
    case 'legsWon':
      return subject === 'match' ? null : (store.legs[at] ?? 0)
    case 'highestCheckout':
      return subject === 'match' ? higher(i, store.maxCheckout) : (store.maxCheckout[at] ?? 0)
    case 'highestVisit':
      return subject === 'match' ? higher(i, store.maxVisit) : (store.maxVisit[at] ?? 0)
    case 'dartsThrown':
      return subject === 'match' ? (store.darts[2 * i] ?? 0) + (store.darts[2 * i + 1] ?? 0) : (store.darts[at] ?? 0)
    case 'average':
      return (store.darts[at] ?? 0) > 0 ? ((store.points[at] ?? 0) * 3) / (store.darts[at] ?? 1) : null
    case 'checkoutRate':
      return (store.chances[at] ?? 0) > 0 ? ((store.checkoutCount[at] ?? 0) / (store.chances[at] ?? 1)) * 100 : null
    default:
      return null
  }
}

/** 1: a piac "igen" oldala teljesül, 0: nem, 2: a piac a meccsen nem értelmezhető (érvénytelen, visszajár). */
function evaluate(m: Market, store: ScenarioStore, i: number): 0 | 1 | 2 {
  const at = 2 * i + player(m.subject)
  switch (m.kind) {
    case 'winner':
      return store.legs[at] === store.legsToWin ? 1 : 0
    case 'legScore':
      return store.legs[2 * i] === m.x && store.legs[2 * i + 1] === m.y ? 1 : 0
    case 'anyCheckout': {
      const count = store.checkoutCount[at] ?? 0
      for (let k = 0; k < count; k++) if (compare(store.checkouts[at * store.legsToWin + k] ?? 0, m.op, m.x, 1e-9)) return 1
      return 0
    }
    default: {
      const v = valueOf(m.kind, m.subject, store, i)
      if (v === null) return 2
      return compare(v, m.op, m.x, m.kind === 'checkoutRate' ? 0.05 : 1e-9) ? 1 : 0
    }
  }
}

export interface MarketEval {
  /** Húzásonként: hány meccsben igaz, és hány meccsben volt értelmezhető. */
  yes: Uint32Array
  valid: Uint32Array
  /** Az esemény ujjlenyomata: két piac ugyanazt jelenti, ha minden szimulált meccsen ugyanaz az eredményük (az ujjlenyomatuk egyezik). */
  key: string
  /** Az átlagos esély (az összes értelmezhető meccsből). */
  probability: number
  /** Az érvénytelen (visszajáró) meccsek aránya. */
  voidShare: number
}

/** Egy piac kiértékelése az összes szimulált meccsen. */
export function evaluateMarket(sim: SimResult, m: Market): MarketEval {
  const { store, draws, perDraw } = sim
  const yes = new Uint32Array(draws)
  const valid = new Uint32Array(draws)
  let hash = 2166136261
  let yesTotal = 0
  let validTotal = 0
  for (let d = 0; d < draws; d++) {
    let y = 0
    let v = 0
    for (let k = 0; k < perDraw; k++) {
      const r = evaluate(m, store, d * perDraw + k)
      hash = Math.imul(hash ^ r, 16777619)
      if (r !== 2) {
        v += 1
        y += r
      }
    }
    yes[d] = y
    valid[d] = v
    yesTotal += y
    validTotal += v
  }
  return {
    yes,
    valid,
    key: `${(hash >>> 0).toString(36)}:${yesTotal}:${validTotal}`,
    probability: validTotal > 0 ? yesTotal / validTotal : 0,
    voidShare: 1 - validTotal / (draws * perDraw),
  }
}

/**
 * Az esély görbéje a húzásokból: minden húzásban a (hány igen / hány meccs) eredményből Beta görbe lesz (a szimuláció véges mintájának
 * bizonytalanságával), a húzások görbéinek átlaga a végső görbe. Azonos eseményre (azonos ujjlenyomat) a görbe is azonos.
 */
export function evalCurve(ev: MarketEval): Curve | null {
  const parts: { curve: Curve; weight: number }[] = []
  for (let d = 0; d < ev.yes.length; d++) {
    const n = ev.valid[d] ?? 0
    if (n > 0) parts.push({ curve: betaCurve(1 + (ev.yes[d] ?? 0), 1 + n - (ev.yes[d] ?? 0)), weight: 1 })
  }
  return mixture(parts)
}

const OP_TEXT: Record<Op, string> = { '<': '<', '<=': '≤', '=': '=', '>=': '≥', '>': '>' }

/** A piac emberi leírása, a játékosok nevével. */
export function describeSimMarket(m: Market, names: { a: string; b: string }): string {
  const who = m.subject === 'A' ? names.a : m.subject === 'B' ? names.b : 'Match'
  const cond = `${OP_TEXT[m.op]} ${m.x}`
  switch (m.kind) {
    case 'winner':
      return `${who} wins the match`
    case 'legsWon':
      return `${who}: legs won ${cond}`
    case 'legScore':
      return `Final score ${names.a} ${m.x} – ${m.y} ${names.b}`
    case 'highestCheckout':
      return `${who}: highest checkout ${cond}`
    case 'anyCheckout':
      return `${who}: at least one checkout ${cond}`
    case 'highestVisit':
      return `${who}: highest visit ${cond}`
    case 'average':
      return `${who}: average ${cond}`
    case 'dartsThrown':
      return `${who}: darts thrown ${cond}`
    case 'checkoutRate':
      return `${who}: checkout % ${cond}`
  }
}

/** Egy piac azonosítója (a listában). */
export const marketId = (m: Market) => `${m.kind}|${m.subject}|${m.op}|${m.x}|${m.y}`

const m0 = (kind: MarketKind, subject: Subject, op: Op, x: number, y = 0): Market => ({ kind, subject, op, x, y })

/**
 * Javasolt piacok a szimulált eloszlásokból: győztes, minden leg-eredmény, és a számszerű piacokhoz a 10/25/50/75/90. percentilis környéki vonalak
 * (hogy az "elfogadható" 5–90% közötti sávba essenek). Csak javaslat: a listához kézzel is lehet piacot adni.
 */
export function suggestMarkets(sim: SimResult): Market[] {
  const out: Market[] = []
  const seen = new Set<string>()
  const push = (m: Market) => {
    const id = marketId(m)
    if (!seen.has(id) && isValidMarket(m, sim.setup.legsToWin)) {
      seen.add(id)
      out.push(m)
    }
  }
  const n = sim.setup.legsToWin
  push(m0('winner', 'A', '=', 0))
  push(m0('winner', 'B', '=', 0))
  for (let k = 0; k < n; k++) {
    push(m0('legScore', 'match', '=', n, k))
    push(m0('legScore', 'match', '=', k, n))
  }

  const lines: [MarketKind, Subject][] = [
    ['highestCheckout', 'A'],
    ['highestCheckout', 'B'],
    ['highestCheckout', 'match'],
    ['highestVisit', 'A'],
    ['highestVisit', 'B'],
    ['highestVisit', 'match'],
    ['dartsThrown', 'match'],
    ['dartsThrown', 'A'],
    ['dartsThrown', 'B'],
    ['average', 'A'],
    ['average', 'B'],
    ['checkoutRate', 'A'],
    ['checkoutRate', 'B'],
  ]
  for (const [kind, subject] of lines) {
    const values: number[] = []
    for (let i = 0; i < sim.store.count; i++) {
      const v = valueOf(kind, subject, sim.store, i)
      if (v !== null) values.push(v)
    }
    if (values.length === 0) continue
    values.sort((a, b) => a - b)
    for (const p of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      const v = values[Math.min(values.length - 1, Math.floor(p * values.length))] ?? 0
      if (kind === 'average') push(m0(kind, subject, '>', Math.round(v * 2) / 2 - 0.25))
      else push(m0(kind, subject, '>=', Math.round(v)))
    }
  }
  for (const subject of ['A', 'B'] as const) {
    for (const x of [40, 80, 100, 120, 140]) push(m0('anyCheckout', subject, '>=', x))
    push(m0('anyCheckout', subject, '<', 100))
  }
  return out
}
