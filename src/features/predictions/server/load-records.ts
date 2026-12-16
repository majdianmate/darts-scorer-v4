import type { prisma } from '#/db'
import { asOfFilter, playedBy, scoreFilter } from './filters'
import type { AsOf } from './filters'
import type { PairRecord, PlayerForm, PredictionUser } from '../lib/types'

type Db = typeof prisma

/** Lezárt meccs, amiben van győztes (a döntetlen / félbehagyott nem számít). */
const finished = { status: 'ENDED', winnerTeamId: { not: null } } as const

const matchSelect = {
  winnerTeamId: true,
  legs: { select: { winnerTeamId: true } },
  players: { select: { teamId: true, userId: true, clubMember: { select: { userId: true } } } },
} as const

type Row = { winnerTeamId: string | null; legs: { winnerTeamId: string | null }[]; players: { teamId: string; userId: string | null; clubMember: { userId: string | null } | null }[] }

/** A felhasználó csapata a meccsen (null: nem játszott benne). */
const teamOf = (m: Row, userId: string) => m.players.find((p) => (p.userId ?? p.clubMember?.userId) === userId)?.teamId ?? null

/** A felhasználók listája minden lezárt meccs számával és győzelmével (a lista az oldal bal oldalán). */
export async function loadPredictionUsers(db: Db): Promise<PredictionUser[]> {
  const [users, rows] = await Promise.all([
    db.user.findMany({ select: { id: true, displayName: true, username: true, image: true, elo: true } }),
    db.matchPlayer.findMany({
      where: { match: finished, OR: [{ userId: { not: null } }, { clubMember: { userId: { not: null } } }] },
      select: { teamId: true, userId: true, clubMember: { select: { userId: true } }, match: { select: { winnerTeamId: true } } },
    }),
  ])
  const tally = new Map<string, { matches: number; wins: number }>()
  for (const r of rows) {
    const id = r.userId ?? r.clubMember?.userId
    if (!id) continue
    const t = tally.get(id) ?? { matches: 0, wins: 0 }
    t.matches += 1
    if (r.teamId === r.match.winnerTeamId) t.wins += 1
    tally.set(id, t)
  }
  return users
    .map((u) => ({ id: u.id, name: u.displayName, username: u.username, image: u.image, elo: u.elo, matches: tally.get(u.id)?.matches ?? 0, wins: tally.get(u.id)?.wins ?? 0 }))
    .sort((a, b) => b.matches - a.matches || a.name.localeCompare(b.name))
}

/** Egy játékos legutóbbi `last` lezárt meccsének mérlege meccsben és legben (a legfrissebb elöl). */
async function recordOf(db: Db, userId: string, last: number, startingScore: number | null, asOf?: AsOf | null) {
  const matches = await db.match.findMany({
    where: { ...finished, ...scoreFilter(startingScore), ...asOfFilter(asOf), ...playedBy(userId) },
    orderBy: { endedAt: { sort: 'desc', nulls: 'last' } },
    take: last,
    select: matchSelect,
  })
  let wins = 0
  let losses = 0
  let legWins = 0
  let legLosses = 0
  for (const m of matches) {
    const team = teamOf(m, userId)
    if (!team) continue
    if (team === m.winnerTeamId) wins += 1
    else losses += 1
    for (const l of m.legs) {
      if (l.winnerTeamId === null) continue
      if (l.winnerTeamId === team) legWins += 1
      else legLosses += 1
    }
  }
  return { wins, losses, legWins, legLosses }
}

/** A két játékos egymás elleni meccsei és legjei (csak ahol ellenfelek voltak, nem csapattársak). */
async function pairOf(db: Db, aId: string, bId: string, last: number, startingScore: number | null, asOf?: AsOf | null): Promise<PairRecord> {
  const matches = await db.match.findMany({
    where: { ...finished, ...scoreFilter(startingScore), ...asOfFilter(asOf), AND: [playedBy(aId), playedBy(bId)] },
    orderBy: { endedAt: { sort: 'desc', nulls: 'last' } },
    take: last,
    select: matchSelect,
  })
  let aWins = 0
  let bWins = 0
  let aLegWins = 0
  let bLegWins = 0
  for (const m of matches) {
    const ta = teamOf(m, aId)
    const tb = teamOf(m, bId)
    if (!ta || !tb || ta === tb) continue
    if (ta === m.winnerTeamId) aWins += 1
    else if (tb === m.winnerTeamId) bWins += 1
    for (const l of m.legs) {
      if (l.winnerTeamId === ta) aLegWins += 1
      else if (l.winnerTeamId === tb) bLegWins += 1
    }
  }
  return { aId, bId, aWins, bWins, aLegWins, bLegWins }
}

/** A kijelölt játékosok formája és az összes párjuk egymás elleni mérlege. */
export async function loadWinRecords(db: Db, userIds: string[], last: number, startingScore: number | null, asOf?: AsOf | null): Promise<{ players: PlayerForm[]; pairs: PairRecord[] }> {
  const ids = [...new Set(userIds)]
  const [users, records] = await Promise.all([
    db.user.findMany({ where: { id: { in: ids } }, select: { id: true, displayName: true, username: true, image: true, elo: true, eloMatches: true } }),
    Promise.all(ids.map((id) => recordOf(db, id, last, startingScore, asOf))),
  ])
  const players = ids.flatMap((id, i): PlayerForm[] => {
    const u = users.find((x) => x.id === id)
    const r = records.at(i)
    return u && r ? [{ id, name: u.displayName, username: u.username, image: u.image, wins: r.wins, losses: r.losses, legWins: r.legWins, legLosses: r.legLosses, elo: u.elo, eloMatches: u.eloMatches }] : []
  })

  const pairIds: [string, string][] = []
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairIds.push([ids[i], ids[j]])
  const pairs = await Promise.all(pairIds.map(([a, b]) => pairOf(db, a, b, last, startingScore, asOf)))
  return { players, pairs }
}
