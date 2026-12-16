import { canCheckOutInVisit } from '#/features/match/lib/stats/finish'
import type { prisma } from '#/db'
import type { FinishCount } from '../lib/checkout/types'
import { emptyProfile, MAX_VISIT } from '../lib/sim/types'
import type { ActualStats, ScoreProfile, SimPlayer, SimPopulation } from '../lib/sim/types'
import { gameOf } from './load-checkouts'
import { asOfFilter, playedBy, scoreFilter } from './filters'
import type { AsOf } from './filters'

type Db = typeof prisma

const X01_MODES = ['X01', 'x01']
const TURN_SELECT = { legId: true, teamId: true, playerId: true, score: true, forced: true, dartsThrown: true } as const

interface TurnRow {
  legId: string
  teamId: string
  playerId: string
  score: number
  forced: boolean
  dartsThrown: number
}

type Counts = Map<number, { attempts: number; hits: number }>

interface Acc {
  byValue: Counts
  profile: ScoreProfile
  actual: ActualStats
}

const newAcc = (): Acc => ({ byValue: new Map(), profile: emptyProfile(), actual: { points: 0, darts: 0, legsPlayed: 0, legsWon: 0 } })

const toList = (counts: Counts): FinishCount[] => [...counts.entries()].map(([x, c]) => ({ x, ...c })).sort((a, b) => a.x - b.x)

/**
 * Egy meccs körei a szimulációhoz. A maradékot a körök pontjaiból számoljuk újra (leg és csapat szerint), ahogy a statisztika is;
 * a kierőszakolt körök kimaradnak. Kiszállható maradékról indult köröket maradékonként számoljuk (kísérlet / siker),
 * a 170 fölötti maradékról indult köröket a pontszám-eloszláshoz gyűjtjük, a kiszálló körökből a dobott nyilak számát.
 * `accept` szűri, kinek a körei számítanak (nélküle mindenkié).
 */
function tally(turns: TurnRow[], startingScore: number, acc: Acc, accept?: (playerId: string) => boolean) {
  const scored = new Map<string, number>()
  const legs = new Set<string>()
  for (const t of turns) {
    const key = `${t.legId}:${t.teamId}`
    const before = Math.max(0, startingScore - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    if (t.forced || (accept && !accept(t.playerId)) || before <= 0) continue
    legs.add(key)
    acc.actual.points += t.score
    acc.actual.darts += t.dartsThrown
    const finished = before - t.score <= 0
    if (before > 170) acc.profile.scores[Math.min(MAX_VISIT, Math.max(0, t.score))] += 1
    if (canCheckOutInVisit(before, 'DOUBLE')) {
      const c = acc.byValue.get(before) ?? { attempts: 0, hits: 0 }
      c.attempts += 1
      if (finished) c.hits += 1
      acc.byValue.set(before, c)
    }
    if (finished) {
      acc.actual.legsWon += 1
      acc.profile.finishDarts[Math.min(3, Math.max(1, t.dartsThrown)) - 1] += 1
    }
  }
  acc.actual.legsPlayed += legs.size
}

async function playerAcc(db: Db, userId: string, last: number, startingScore: number | null, asOf?: AsOf | null): Promise<{ acc: Acc; matchesFound: number; matchesUsed: number }> {
  const matches = await db.match.findMany({
    where: { status: 'ENDED', gameMode: { in: X01_MODES }, ...scoreFilter(startingScore), ...asOfFilter(asOf), ...playedBy(userId) },
    orderBy: { endedAt: { sort: 'desc', nulls: 'last' } },
    take: last,
    select: {
      settings: true,
      players: { select: { id: true, userId: true, clubMember: { select: { userId: true } } } },
      turns: { orderBy: { seq: 'asc' }, select: TURN_SELECT },
    },
  })
  const acc = newAcc()
  let matchesUsed = 0
  for (const m of matches) {
    const game = gameOf(m.settings)
    if (game.outMode !== 'DOUBLE') continue
    matchesUsed += 1
    const mine = new Set(m.players.filter((p) => (p.userId ?? p.clubMember?.userId) === userId).map((p) => p.id))
    tally(m.turns, game.startingScore, acc, (id) => mine.has(id))
  }
  return { acc, matchesFound: matches.length, matchesUsed }
}

/** A kijelölt játékosok kör szintű története a szimulációhoz (double out meccsek). */
export async function loadSimulationPlayers(db: Db, userIds: string[], last: number, startingScore: number | null, asOf?: AsOf | null): Promise<SimPlayer[]> {
  const ids = [...new Set(userIds)]
  const [users, accs] = await Promise.all([
    db.user.findMany({ where: { id: { in: ids } }, select: { id: true, displayName: true, username: true, image: true } }),
    Promise.all(ids.map((id) => playerAcc(db, id, last, startingScore, asOf))),
  ])
  return ids.flatMap((id, i): SimPlayer[] => {
    const u = users.find((x) => x.id === id)
    const a = accs.at(i)
    return u && a ? [{ id, name: u.displayName, username: u.username, image: u.image, byValue: toList(a.acc.byValue), profile: a.acc.profile, actual: a.acc.actual, matchesFound: a.matchesFound, matchesUsed: a.matchesUsed }] : []
  })
}

const CACHE_MS = 5 * 60_000
const populationCache = new Map<string, { at: number; data: SimPopulation }>()

/** MINDENKI összesítése (vendégekkel együtt), lapozva; öt percig gyorsítótárban. */
export async function loadSimulationPopulation(db: Db, startingScore: number | null, cap?: number, asOf?: AsOf | null): Promise<SimPopulation> {
  const key = `${startingScore ?? 'any'}:${cap ?? 'all'}:${asOf ? `${asOf.before.toISOString()}:${asOf.excludeId}` : 'now'}`
  const cached = populationCache.get(key)
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data

  const acc = newAcc()
  if (cap !== undefined) {
    // Csak a legutóbbi `cap` meccs (gyorsabb, a fogadások árazásához elég)
    const recent = await db.match.findMany({
      where: { status: 'ENDED', gameMode: { in: X01_MODES }, ...scoreFilter(startingScore), ...asOfFilter(asOf) },
      orderBy: { endedAt: { sort: 'desc', nulls: 'last' } },
      take: cap,
      select: { settings: true, turns: { orderBy: { seq: 'asc' }, select: TURN_SELECT } },
    })
    for (const m of recent) {
      const game = gameOf(m.settings)
      if (game.outMode === 'DOUBLE') tally(m.turns, game.startingScore, acc)
    }
    const data: SimPopulation = { byValue: toList(acc.byValue), profile: acc.profile }
    populationCache.set(key, { at: Date.now(), data })
    // A régebbi meccsek "akkori" állapota sokféle lehet: a gyorsítótár ne nőjön korlátlanul
    if (populationCache.size > 60) populationCache.delete(populationCache.keys().next().value as string)
    return data
  }
  let cursor: string | undefined
  for (;;) {
    const matches = await db.match.findMany({
      where: { status: 'ENDED', gameMode: { in: X01_MODES }, ...scoreFilter(startingScore) },
      orderBy: { id: 'asc' },
      take: 100,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: { id: true, settings: true, turns: { orderBy: { seq: 'asc' }, select: TURN_SELECT } },
    })
    const last = matches.at(-1)
    if (!last) break
    for (const m of matches) {
      const game = gameOf(m.settings)
      if (game.outMode === 'DOUBLE') tally(m.turns, game.startingScore, acc)
    }
    cursor = last.id
  }
  const data: SimPopulation = { byValue: toList(acc.byValue), profile: acc.profile }
  populationCache.set(key, { at: Date.now(), data })
  return data
}
