import { betaCurve, curveStats } from '#/features/predictions/lib/curve'
import type { Curve } from '#/features/predictions/lib/curve'
import { runLegsOnly } from '#/features/predictions/lib/sim/legs-only'
import { evalCurve, evaluateMarket, isValidMarket } from '#/features/predictions/lib/sim/markets'
import type { MarketKind } from '#/features/predictions/lib/sim/markets'
import { prepareBase } from '#/features/predictions/lib/sim/params'
import { runSimulation } from '#/features/predictions/lib/sim/run'
import { runTeamSimulation } from '#/features/predictions/lib/sim/team-match'
import type { SimResult } from '#/features/predictions/lib/sim/run'
import type { SimPlayer, SimPopulation } from '#/features/predictions/lib/sim/types'
import { computeOdds } from '#/features/predictions/lib/odds'
import { compare } from '../claim'
import type { Op } from '../claim'
import { compactCurve } from '../bet-model'
import type { BetModel } from '../bet-model'
import { PRICING } from './config'
import { toSimMarket } from './spec'
import type { ClaimSpec, Support } from './spec'

export interface BookSide {
  name: string
  /** A játékos története (null: vendég / nincs adat). Csapatnál nincs. */
  player: SimPlayer | null
}

export interface BookInput {
  support: Support
  legsToWin: number
  startingScore: number
  a: BookSide
  b: BookSide
  /** Egy oldal létszáma (1: egy az egy ellen). */
  teamSize: number
  /** Csapatos meccsen a játékosok: az A csapat tagjai, majd a B csapaté (1 az 1 ellen üres). */
  roster: BookSide[]
  population: SimPopulation
  /** Az A oldal leg-nyerési esélyének görbéje. */
  legCurve: Curve
  seed: number
}

/** Egy meccs szimulált világa: ebből árazható minden piac. */
export interface Book {
  input: BookInput
  /** Az oldalak (csapatok) összesítése. */
  sim: SimResult
  /** Csapatos meccsen játékosonként egy tár (a `roster` sorrendjében). */
  players?: SimResult[]
}

const LEG_KINDS: MarketKind[] = ['winner', 'legsWon', 'legScore']

/** A meccs szimulációja a támogatási szintnek megfelelően. */
export async function buildBook(input: BookInput): Promise<Book> {
  const setup = { legsToWin: input.legsToWin, startingScore: input.startingScore, first: 'random' } as const
  if (input.support === 'full' && input.teamSize >= 2) {
    const bases = input.roster.map((r) => prepareBase(r.player, input.population))
    const team = await runTeamSimulation({
      setup,
      a: bases.slice(0, input.teamSize),
      b: bases.slice(input.teamSize),
      legCurve: input.legCurve,
      draws: PRICING.full.draws,
      perDraw: PRICING.full.perDraw,
      seed: input.seed,
    })
    return { input, sim: team.side, players: team.players }
  }
  if (input.support === 'full') {
    const sim = await runSimulation({
      setup,
      a: prepareBase(input.a.player, input.population),
      b: prepareBase(input.b.player, input.population),
      legCurve: input.legCurve,
      draws: PRICING.full.draws,
      perDraw: PRICING.full.perDraw,
      seed: input.seed,
    })
    return { input, sim }
  }
  return { input, sim: runLegsOnly(setup, input.legCurve, PRICING.legsOnly.draws, PRICING.legsOnly.perDraw, input.seed) }
}

export interface Priced {
  spec: ClaimSpec
  /** Ugyanazt az eseményt jelentő állítások azonos ujjlenyomatot kapnak (azonos esély és szorzó). */
  key: string
  probability: number
  low: number
  high: number
  /** Az igaz / hamis oldal szorzója (2 tizedesre kerekítve). */
  yes: number
  no: number
  /** null: ajánlható; különben az ok ("too rare", "too likely", "only 6 matches on record"). */
  unavailable: string | null
  model: BetModel
}

/** A kevés előélet üzenete (a piacok elrejtésénél és a nem kínálható okaként). */
/** Kevés előélet figyelmeztetése: a modell ilyenkor főleg az átlagos játékosra támaszkodik. */
export const thinNote = (name: string, n: number) => `${name} has only ${n} ${n === 1 ? 'match' : 'matches'} on record, so the odds lean on the average player`

const r2 = (x: number) => Math.round(x * 100) / 100
const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`

const sidePlayers = (input: BookInput, spec: ClaimSpec): BookSide[] => {
  if (spec.slot !== undefined) return input.roster.slice(spec.slot, spec.slot + 1)
  const side = spec.side
  return side === 'A' ? [input.a] : side === 'B' ? [input.b] : [input.a, input.b]
}

/** Egy összesítés (érték → találat) tartomány-aránya: [feltételbe eső találat, összes találat]. */
function share(rows: readonly { x: number; hits: number }[], op: Op, line: number): [number, number] {
  let inside = 0
  let total = 0
  for (const r of rows) {
    total += r.hits
    if (compare(r.x, op, line)) inside += r.hits
  }
  return [inside, total]
}

/** A bizonyíték-sorok: a modell mögötti tényleges számok, rövid, olvasható formában. */
function evidenceFor(input: BookInput, spec: ClaimSpec): string[] {
  const out: string[] = []
  const both = spec.metric === 'WINNER' || spec.metric === 'FINAL_LEGS' || spec.metric === 'FINAL_SCORE'
  if (both && input.teamSize >= 2) return out
  for (const s of both ? [input.a, input.b] : sidePlayers(input, spec)) {
    const p = s.player
    if (!p || p.matchesUsed === 0) {
      out.push(`${s.name}: no match history yet, so the odds use the average player`)
      continue
    }
    if (p.matchesFound < PRICING.minMatches) out.push(thinNote(s.name, p.matchesFound))
    switch (spec.metric) {
      case 'WINNER':
      case 'FINAL_LEGS':
      case 'FINAL_SCORE':
        out.push(`${s.name}: ${p.actual.legsWon}/${p.actual.legsPlayed} legs won in ${p.matchesUsed} matches`)
        break
      case 'HIGHEST_CHECKOUT':
      case 'ANY_CHECKOUT': {
        if (spec.op === null || spec.line === null) break
        const rows = (list: typeof p.byValue) => list.map((c) => ({ x: c.x, hits: c.hits }))
        const own = share(rows(p.byValue), spec.op, spec.line)
        const all = share(rows(input.population.byValue), spec.op, spec.line)
        out.push(`${s.name}: ${own[0]}/${own[1]} checkouts ${op(spec.op)} ${spec.line} · Everyone: ${all[0].toLocaleString('en')}/${all[1].toLocaleString('en')}`)
        break
      }
      case 'HIGHEST_VISIT':
      case 'HAS_180': {
        const op2: Op = spec.metric === 'HAS_180' ? '>=' : (spec.op ?? '>=')
        const line = spec.metric === 'HAS_180' ? 180 : (spec.line ?? 180)
        const rows = (scores: readonly number[]) => scores.map((hits, x) => ({ x, hits }))
        const own = share(rows(p.profile.scores), op2, line)
        const all = share(rows(input.population.profile.scores), op2, line)
        out.push(`${s.name}: ${pct(own[1] > 0 ? own[0] / own[1] : 0)} of visits ${op(op2)} ${line} · Everyone: ${pct(all[1] > 0 ? all[0] / all[1] : 0)}`)
        break
      }
      case 'AVERAGE':
        out.push(`${s.name}: averages ${p.actual.darts > 0 ? ((p.actual.points * 3) / p.actual.darts).toFixed(1) : '–'} in ${p.matchesUsed} matches`)
        break
      case 'DARTS_THROWN':
        out.push(`${s.name}: ${p.matchesUsed > 0 ? Math.round(p.actual.darts / p.matchesUsed) : '–'} darts per match on average`)
        break
      default:
        break
    }
  }
  return out
}

/** A grafikon jelmagyarázata: az alany neve. */
function labelFor(input: BookInput, spec: ClaimSpec): string {
  if (spec.slot !== undefined) return input.roster[spec.slot]?.name ?? 'Player'
  return spec.side === 'A' ? input.a.name : spec.side === 'B' ? input.b.name : 'Match'
}

/**
 * Az "átlagos játékos" görbéje: az összes játékos adatából az állítás szerinti arány (találat / összes), béta-eloszlásként.
 * Csak ott van, ahol az egyéni bizonyíték is ilyen arányokból áll (checkout, legnagyobb kör).
 */
function referenceFor(input: BookInput, spec: ClaimSpec): number[] | undefined {
  if (spec.op === null || spec.line === null) return undefined
  let hits = 0
  let total = 0
  if (spec.metric === 'HIGHEST_CHECKOUT' || spec.metric === 'ANY_CHECKOUT') {
    ;[hits, total] = share(input.population.byValue.map((c) => ({ x: c.x, hits: c.hits })), spec.op, spec.line)
  } else if (spec.metric === 'HIGHEST_VISIT') {
    ;[hits, total] = share(input.population.profile.scores.map((h, x) => ({ x, hits: h })), spec.op, spec.line)
  } else return undefined
  if (total <= 0) return undefined
  // A nagyon nagy minták miatt a görbe szűk marad, de a számítás stabil
  const scale = Math.min(1, 5000 / total)
  return compactCurve(betaCurve(1 + hits * scale, 1 + (total - hits) * scale))
}

const op = (o: Op) => (o === '>=' ? '≥' : o === '<=' ? '≤' : o)

/**
 * Egy állítás árazása a szimulált világból: esély, tartomány, szorzók, a rögzítendő modell-pillanatkép.
 * Az azonos eseményt jelentő állítások ugyanazt a `key`-t, esélyt és szorzót kapják. Null: ehhez a meccshez nincs ilyen piac.
 */
export function priceClaim(book: Book, spec: ClaimSpec): Priced | null {
  const market = toSimMarket(spec)
  if (!market || !isValidMarket(market, book.input.legsToWin)) return null
  if (book.input.support !== 'full' && !LEG_KINDS.includes(market.kind)) return null
  const sim = spec.slot !== undefined ? book.players?.[spec.slot] : book.sim
  if (!sim) return null
  const ev = evaluateMarket(sim, market)
  const curve = evalCurve(ev)
  if (!curve) return null
  const stats = curveStats(curve)
  const odds = computeOdds(stats, PRICING.margin, PRICING.loading, PRICING.maxOdds)
  const unavailable = (stats.mean < PRICING.band.min ? 'too unlikely' : stats.mean > PRICING.band.max ? 'too likely' : null)
  return {
    spec,
    key: ev.key,
    probability: stats.mean,
    low: stats.low,
    high: stats.high,
    yes: r2(odds.a.offered),
    no: r2(odds.b.offered),
    unavailable,
    model: { v: 1, p: stats.mean, low: stats.low, high: stats.high, curve: compactCurve(curve), evidence: evidenceFor(book.input, spec), label: labelFor(book.input, spec), ref: referenceFor(book.input, spec) },
  }
}
