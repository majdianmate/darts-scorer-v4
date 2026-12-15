import type { OutMode } from '#/features/match/engine/checkout'
import { canCheckOutInVisit } from '#/features/match/lib/stats/finish'
import type { prisma } from '#/db'
import type { CheckoutPlayer, FinishCount } from '../lib/checkout/types'
import { playedBy, scoreFilter } from './filters'

type Db = typeof prisma

const X01_MODES = ['X01', 'x01']

type Counts = Map<number, { attempts: number; hits: number }>

/** A meccs beállításaiból (JSON) a kezdőpontszám és a kiszálló szabály, hiányzó értékre az alapérték (501, double out). */
export function gameOf(settings: unknown): { startingScore: number; outMode: OutMode } {
  const raw = settings && typeof settings === 'object' && !Array.isArray(settings) ? (settings as Record<string, unknown>) : {}
  const game = raw.game && typeof raw.game === 'object' && !Array.isArray(raw.game) ? (raw.game as Record<string, unknown>) : {}
  return {
    startingScore: typeof game.startingScore === 'number' ? game.startingScore : 501,
    outMode: game.outMode === 'STRAIGHT' || game.outMode === 'MASTER' ? game.outMode : 'DOUBLE',
  }
}

interface TurnRow {
  legId: string
  teamId: string
  playerId: string
  score: number
  forced: boolean
}

/**
 * Egy meccs kiszállható maradékról indult köreinek összesítése. A maradékot a körök pontjaiból újraszámoljuk (leg és csapat szerint,
 * a kezdőpontszámból kivonva), ahogy a meccs-statisztika is. A kierőszakolt körök kimaradnak. Sikeres a kör, ha a maradékot lenullázta.
 * `accept` szűri, kinek a körei számítanak (nélküle mindenkié).
 */
function tally(turns: TurnRow[], startingScore: number, outMode: OutMode, counts: Counts, accept?: (playerId: string) => boolean) {
  const scored = new Map<string, number>()
  for (const t of turns) {
    const key = `${t.legId}:${t.teamId}`
    const before = Math.max(0, startingScore - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    if (t.forced || (accept && !accept(t.playerId))) continue
    if (before <= 0 || !canCheckOutInVisit(before, outMode)) continue
    const c = counts.get(before) ?? { attempts: 0, hits: 0 }
    c.attempts += 1
    if (before - t.score <= 0) c.hits += 1
    counts.set(before, c)
  }
}

const toList = (counts: Counts): FinishCount[] =>
  [...counts.entries()].map(([x, c]) => ({ x, ...c })).sort((a, b) => a.x - b.x)

/** Egy játékos minden kiszállható maradékról indult köre (a legutóbbi `last` lezárt x01 meccséből), maradékonként összesítve. */
async function playerCounts(db: Db, userId: string, last: number, startingScore: number | null, outMode: OutMode): Promise<{ byValue: FinishCount[]; matchesFound: number; matchesUsed: number }> {
  const matches = await db.match.findMany({
    where: { status: 'ENDED', gameMode: { in: X01_MODES }, ...scoreFilter(startingScore), ...playedBy(userId) },
    orderBy: { endedAt: { sort: 'desc', nulls: 'last' } },
    take: last,
    select: {
      settings: true,
      players: { select: { id: true, userId: true, clubMember: { select: { userId: true } } } },
      turns: { orderBy: { seq: 'asc' }, select: { legId: true, teamId: true, playerId: true, score: true, forced: true } },
    },
  })

  const counts: Counts = new Map()
  let matchesUsed = 0
  for (const m of matches) {
    const game = gameOf(m.settings)
    if (game.outMode !== outMode) continue
    matchesUsed += 1
    const mine = new Set(m.players.filter((p) => (p.userId ?? p.clubMember?.userId) === userId).map((p) => p.id))
    tally(m.turns, game.startingScore, outMode, counts, (id) => mine.has(id))
  }
  return { byValue: toList(counts), matchesFound: matches.length, matchesUsed }
}

/** A kijelölt játékosok kiszálló-története (játékosonként maradékonkénti összesítés). */
export async function loadCheckoutRecords(db: Db, userIds: string[], last: number, startingScore: number | null, outMode: OutMode): Promise<CheckoutPlayer[]> {
  const ids = [...new Set(userIds)]
  const [users, counts] = await Promise.all([
    db.user.findMany({ where: { id: { in: ids } }, select: { id: true, displayName: true, username: true, image: true } }),
    Promise.all(ids.map((id) => playerCounts(db, id, last, startingScore, outMode))),
  ])
  return ids.flatMap((id, i): CheckoutPlayer[] => {
    const u = users.find((x) => x.id === id)
    const c = counts.at(i)
    return u && c ? [{ id, name: u.displayName, username: u.username, image: u.image, ...c }] : []
  })
}

const CACHE_MS = 5 * 60_000
const populationCache = new Map<string, { at: number; data: FinishCount[] }>()

/**
 * MINDENKI összesítése (a vendégekkel együtt): az adott maradékról összesen hány kör indult, és hányból szállt ki valaki.
 * Ez összevont arány (az összes siker / az összes kör), nem a játékosok rátáinak átlaga, így a sokat próbálók többet számítanak.
 * Az összes meccset végigolvassa (lapozva), ezért öt percig gyorsítótárba kerül.
 */
export async function loadPopulation(db: Db, startingScore: number | null, outMode: OutMode): Promise<FinishCount[]> {
  const key = `${startingScore ?? 'any'}:${outMode}`
  const cached = populationCache.get(key)
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data

  const counts: Counts = new Map()
  let cursor: string | undefined
  for (;;) {
    const matches = await db.match.findMany({
      where: { status: 'ENDED', gameMode: { in: X01_MODES }, ...scoreFilter(startingScore) },
      orderBy: { id: 'asc' },
      take: 100,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      select: { id: true, settings: true, turns: { orderBy: { seq: 'asc' }, select: { legId: true, teamId: true, playerId: true, score: true, forced: true } } },
    })
    const last = matches.at(-1)
    if (!last) break
    for (const m of matches) {
      const game = gameOf(m.settings)
      if (game.outMode === outMode) tally(m.turns, game.startingScore, outMode, counts)
    }
    cursor = last.id
  }
  const data = toList(counts)
  populationCache.set(key, { at: Date.now(), data })
  return data
}
