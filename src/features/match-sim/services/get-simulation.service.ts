import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { BetError } from '#/features/bets/errors/bet-error'
import { priceClaim } from '#/features/bets/lib/pricing/book'
import { betRelation } from '#/features/bets/server/bet-access'
import { getBundle } from '#/features/bets/server/book-store'
import { prepareBase } from '#/features/predictions/lib/sim/params'
import { hashSeed } from '#/features/predictions/lib/sim/rng'
import { sampleMatch } from '#/features/predictions/lib/sim/sample-match'
import type { SampledMatch } from '#/features/predictions/lib/sim/sample-match'
import { authed } from '#/features/clubs/server/authed'

export interface SimulationTeam {
  id: string
  name: string
  color: string
  players: { id: string; name: string }[]
}

/** Egy mutató eloszlása a mintákon: 10. / 50. / 90. percentilis. */
export type Spread = [number, number, number]

export interface ExpectedStats {
  average: Spread
  highestVisit: Spread
  bestCheckout: Spread
  darts: Spread
}

/** Hány mintameccsből számoljuk a várható értékeket és választjuk ki a tipikus lefutást. */
const SAMPLES = 400

export interface MatchSimulation {
  available: boolean
  /** Ha nem elérhető: miért. */
  reason: string | null
  startingScore: number
  legsToWin: number
  teams: SimulationTeam[]
  /** Az A csapat (első) győzelmi esélye és 90%-os tartománya a fogadások modelljéből. */
  winChance: { p: number; low: number; high: number } | null
  /** A megjelenített lefutás: az első szimuláció a legtipikusabb, az újak más (véletlen) lefutások. */
  sample: SampledMatch | null
  /** Játékosonként a várható statisztikák (a mintákból), a `sample.players` sorrendjében. */
  expected: ExpectedStats[]
  /** A leggyakoribb végeredmények (A–B legek) és gyakoriságuk. */
  scores: { a: number; b: number; share: number }[]
  variant: number
}

const empty = (reason: string, variant: number): MatchSimulation => ({ available: false, reason, startingScore: 501, legsToWin: 1, teams: [], winChance: null, sample: null, expected: [], scores: [], variant })

/**
 * GET MATCH SIMULATION: a meccs egy szimulált lefutása körről körre (a meccs azonosítójából és a `variant` sorszámból képzett mag miatt
 * ugyanaz mindenkinek), a győzelmi esélyével. Csak X01 double out meccsre, egyforma létszámú csapatokkal.
 */
export const getMatchSimulation = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ matchId: z.string().uuid(), variant: z.number().int().min(0).max(999) }))
  .handler(async ({ data, context: { me } }): Promise<MatchSimulation> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    const bundle = await getBundle(prisma, data.matchId)
    if (!bundle || bundle.book.input.support !== 'full') return empty('The simulation needs a 501-style double-out match with the same number of players on both sides.', data.variant)

    const { ctx, book } = bundle
    const { input } = book
    const size = Math.max(1, input.teamSize)
    const bases = (input.teamSize >= 2 ? input.roster : [input.a, input.b]).map((r) => prepareBase(r.player, input.population))
    const seed = hashSeed(data.matchId)
    const all = Array.from({ length: SAMPLES }, (_, i) =>
      sampleMatch({ legsToWin: input.legsToWin, startingScore: input.startingScore, a: bases.slice(0, size), b: bases.slice(size), legCurve: input.legCurve, seed: (seed + Math.imul(i + 1, 0x9e3779b1)) >>> 0 }),
    )
    const slots = 2 * size
    const avgOf = (p: { points: number; darts: number }) => (p.darts > 0 ? (p.points * 3) / p.darts : 0)
    const spread = (xs: number[]): Spread => {
      const v = [...xs].sort((x, y) => x - y)
      const at = (q: number) => v[Math.min(v.length - 1, Math.floor(q * v.length))] ?? 0
      return [at(0.1), at(0.5), at(0.9)]
    }
    const expected: ExpectedStats[] = Array.from({ length: slots }, (_, k) => ({
      average: spread(all.map((m) => avgOf(m.players[k] ?? { points: 0, darts: 0 }))),
      highestVisit: spread(all.map((m) => m.players[k]?.maxVisit ?? 0)),
      bestCheckout: spread(all.map((m) => m.players[k]?.maxCheckout ?? 0)),
      darts: spread(all.map((m) => m.players[k]?.darts ?? 0)),
    }))
    // A leggyakoribb végeredmények
    const counts = new Map<string, number>()
    for (const m of all) counts.set(`${m.score[0]}-${m.score[1]}`, (counts.get(`${m.score[0]}-${m.score[1]}`) ?? 0) + 1)
    const ranked = [...counts.entries()].sort((x, y) => y[1] - x[1])
    const scores = ranked.slice(0, 4).map(([key, n]) => ({ a: Number(key.split('-')[0]), b: Number(key.split('-')[1]), share: n / SAMPLES }))
    const modal = ranked.at(0)?.[0]
    // A tipikus lefutás: a leggyakoribb végeredményű minták közül az, amelyik a játékosok várható értékeihez (átlag, nyilak) a legközelebb van
    const distance = (m: SampledMatch) =>
      m.players.reduce((sum, p, k) => {
        const e = expected.at(k)
        if (!e) return sum
        const dAvg = (avgOf(p) - e.average[1]) / Math.max(1, e.average[2] - e.average[0])
        const dDarts = (p.darts - e.darts[1]) / Math.max(1, e.darts[2] - e.darts[0])
        return sum + dAvg * dAvg + dDarts * dDarts
      }, 0)
    const typical = all.filter((m) => `${m.score[0]}-${m.score[1]}` === modal).sort((x, y) => distance(x) - distance(y)).at(0) ?? all.at(0) ?? null
    // Az új szimulációk: egy másik, a tipikustól független minta
    const sample = data.variant === 0 ? typical : (all.at((data.variant * 37) % SAMPLES) ?? typical)
    const priced = priceClaim(book, { metric: 'WINNER', side: 'A', op: null, line: null })
    return {
      available: true,
      reason: null,
      startingScore: input.startingScore,
      legsToWin: input.legsToWin,
      teams: ctx.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, players: t.players.map((p) => ({ id: p.id, name: p.name })) })),
      winChance: priced ? { p: priced.probability, low: priced.low, high: priced.high } : null,
      sample,
      expected,
      scores,
      variant: data.variant,
    }
  })
