import type { prisma } from '#/db'
import { betaCurve } from '#/features/predictions/lib/curve'
import type { Curve } from '#/features/predictions/lib/curve'
import { firstToWinProbability, toLegCurve } from '#/features/predictions/lib/match-length'
import type { SimPlayer } from '#/features/predictions/lib/sim/types'
import { createWinEngine } from '#/features/predictions/lib/win'
import { winInputFor } from '#/features/predictions/lib/win/input'
import { loadSimulationPlayers, loadSimulationPopulation } from '#/features/predictions/server/load-simulation'
import { loadWinRecords } from '#/features/predictions/server/load-records'
import { hashSeed } from '#/features/predictions/lib/sim/rng'
import { buildBook } from '../lib/pricing/book'
import type { Book } from '../lib/pricing/book'
import { PRICING } from '../lib/pricing/config'
import { loadMatchContext } from './match-context'
import type { MatchCtx } from './match-context'

type Db = typeof prisma

export interface Bundle {
  ctx: MatchCtx
  book: Book
}

/** A leg-esély, amelyből a "first to n" meccs-esély `p` (felezéssel). */
function legChanceFor(p: number, n: number): number {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (firstToWinProbability(mid, n) < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Tartalék leg-görbe, ha nincs meccs-történet: az ELO-különbségből, véges (`eloStrength`) biztonsággal. */
function eloCurve(eloA: number, eloB: number, n: number): Curve {
  const p = 1 / (1 + 10 ** ((eloB - eloA) / 400))
  const q = legChanceFor(Math.min(0.97, Math.max(0.03, p)), n)
  return betaCurve(1 + PRICING.eloStrength * q, 1 + PRICING.eloStrength * (1 - q))
}

const average = (xs: number[]) => (xs.length > 0 ? xs.reduce((a, v) => a + v, 0) / xs.length : 1000)

/** A meccs szimulált világa és a hozzá tartozó adatok (nem a gyorsítótárból). */
async function build(db: Db, matchId: string): Promise<Bundle | null> {
  const ctx = await loadMatchContext(db, matchId)
  if (!ctx || ctx.support === 'none') return null
  const teamA = ctx.teams.at(0)
  const teamB = ctx.teams.at(1)
  if (!teamA || !teamB) return null

  const uids = [...new Set(ctx.teams.flatMap((t) => t.players.map((p) => p.userId)).filter((u): u is string => !!u))]
  const users = uids.length > 0 ? await db.user.findMany({ where: { id: { in: uids } }, select: { id: true, elo: true } }) : []
  // Lezárt meccsnél a meccs előtti ELO (ha rögzítve van), különben a mostani
  const eloOf = (p: { userId: string | null; eloBefore: number | null }) => p.eloBefore ?? users.find((x) => x.id === p.userId)?.elo ?? 1000
  const eloA = average(teamA.players.map(eloOf))
  const eloB = average(teamB.players.map(eloOf))

  const oneVsOne = ctx.teamSize === 1
  const playerA = teamA.players.at(0)
  const playerB = teamB.players.at(0)
  const full = ctx.support === 'full'
  // Szetes meccs / más játékmód: csak a győztes, az ELO-ból, és a meccs egy "leg" (a meccs-esély maga)
  const winnerOnly = ctx.support === 'winner'
  const legsToWin = winnerOnly ? 1 : ctx.legsToWin

  // A játékosok története (csak teljes szimulációhoz, egy az egy ellen)
  let simPlayers: SimPlayer[] = []
  let population = { byValue: [] as SimPlayer['byValue'], profile: { scores: new Array<number>(181).fill(0), finishDarts: [0, 0, 0] as [number, number, number] } }
  if (full && uids.length > 0) {
    ;[simPlayers, population] = await Promise.all([loadSimulationPlayers(db, uids, PRICING.history, null, ctx.asOf), loadSimulationPopulation(db, null, PRICING.populationMatches, ctx.asOf)])
  } else if (full) {
    population = await loadSimulationPopulation(db, null, PRICING.populationMatches, ctx.asOf)
  }

  // A leg-nyerési esély görbéje: a Win modellek keveréke (ha mindkét játékosnak van története), különben az ELO
  let legCurve: Curve = eloCurve(eloA, eloB, legsToWin)
  if (oneVsOne && !winnerOnly && playerA?.userId && playerB?.userId && playerA.userId !== playerB.userId) {
    const records = await loadWinRecords(db, [playerA.userId, playerB.userId], PRICING.history, null, ctx.asOf)
    const recA = records.players.find((p) => p.id === playerA.userId)
    const recB = records.players.find((p) => p.id === playerB.userId)
    if (recA && recB) {
      const a = { ...recA, elo: eloOf(playerA) }
      const b = { ...recB, elo: eloOf(playerB) }
      const blended = createWinEngine().run(winInputFor(a, b, records.pairs, legsToWin)).blended
      if (blended) legCurve = toLegCurve(blended, legsToWin)
    }
  }

  const side = (t: typeof teamA, p: typeof playerA) => ({ name: oneVsOne ? (p?.name ?? t.name) : t.name, player: oneVsOne && p?.userId ? (simPlayers.find((s) => s.id === p.userId) ?? null) : null })
  const rosterOf = (t: typeof teamA) => t.players.map((p) => ({ name: p.name, player: p.userId ? (simPlayers.find((s) => s.id === p.userId) ?? null) : null }))
  const book = await buildBook({
    support: ctx.support,
    legsToWin,
    startingScore: ctx.startingScore,
    a: side(teamA, playerA),
    b: side(teamB, playerB),
    teamSize: ctx.teamSize === 1 ? 1 : ctx.perSide,
    roster: ctx.teamSize >= 2 && ctx.perSide > 0 ? [...rosterOf(teamA), ...rosterOf(teamB)] : [],
    population,
    legCurve,
    seed: hashSeed(matchId),
  })
  return { ctx, book }
}

const TTL_MS = 10 * 60_000
const cache = new Map<string, { at: number; promise: Promise<Bundle | null> }>()

/**
 * A meccs szimulált világa (a gyorsítótárból, tíz percig): az új fogadások előnézete és nyitása ebből árazódik. A már megnyitott
 * fogadások szorzói és görbéi a `bets` sorában vannak rögzítve, azokhoz ez nem kell.
 */
export function getBundle(db: Db, matchId: string): Promise<Bundle | null> {
  const hit = cache.get(matchId)
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise
  const promise = build(db, matchId)
  cache.set(matchId, { at: Date.now(), promise })
  promise.catch(() => cache.delete(matchId))
  return promise
}
