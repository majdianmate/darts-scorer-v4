import type { Prisma } from '#/generated/prisma/client'
import { computeElo, ELO, type EloPlayer } from '../lib/elo'

type Tx = Prisma.TransactionClient

/** Befejezett meccs ELO-ja: egyszer fut le (eloApplied). A vendégek nem számítanak. Hívd a tranzakcióban, a meccs lezárása után. */
export async function applyMatchElo(tx: Tx, matchId: string) {
  const m = await tx.match.findUnique({
    where: { id: matchId },
    select: {
      status: true,
      winnerTeamId: true,
      eloApplied: true,
      teams: { select: { id: true, players: { select: { id: true, userId: true, eloShield: true, clubMember: { select: { userId: true } } } } } },
      legs: { orderBy: { number: 'asc' }, select: { id: true, winnerTeamId: true } },
      turns: { orderBy: { seq: 'asc' }, select: { legId: true, teamId: true, playerId: true, score: true, dartsThrown: true, forced: true } },
    },
  })
  if (!m || m.eloApplied || m.status !== 'ENDED' || !m.winnerTeamId) return

  const userOf = (p: { userId: string | null; clubMember: { userId: string | null } | null }) => p.userId ?? p.clubMember?.userId ?? null
  const userIds = m.teams.flatMap((t) => t.players.map(userOf)).filter((u): u is string => !!u)
  const users = await tx.user.findMany({ where: { id: { in: userIds } }, select: { id: true, elo: true, eloMatches: true } })
  const byUser = new Map(users.map((u) => [u.id, u]))

  const stats = new Map<string, { points: number; darts: number; checkouts: number }>()
  const stat = (id: string) => stats.get(id) ?? stats.set(id, { points: 0, darts: 0, checkouts: 0 }).get(id)!
  for (const t of m.turns) {
    if (t.forced) continue
    const s = stat(t.playerId)
    s.points += t.score
    s.darts += t.dartsThrown
  }
  // A leget záró kör játékosa kapja a kiszállást.
  for (const leg of m.legs) {
    if (!leg.winnerTeamId) continue
    const last = [...m.turns].reverse().find((t) => t.legId === leg.id && t.teamId === leg.winnerTeamId)
    if (last && !last.forced) stat(last.playerId).checkouts += 1
  }

  const legWinners = m.legs.map((l) => l.winnerTeamId).filter((w): w is string => !!w)
  const teams = m.teams.map((t) => ({
    id: t.id,
    legsWon: legWinners.filter((w) => w === t.id).length,
    players: t.players.flatMap((p): EloPlayer[] => {
      const uid = userOf(p)
      const u = uid ? byUser.get(uid) : undefined
      if (!uid || !u) return []
      const s = stats.get(p.id) ?? { points: 0, darts: 0, checkouts: 0 }
      return [{ id: p.id, userId: uid, elo: u.elo ?? ELO.START, games: u.eloMatches, shield: p.eloShield, ...s }]
    }),
  }))

  const results = computeElo({ teams, legWinners, winnerTeamId: m.winnerTeamId })
  if (results.length === 0) return
  for (const r of results) {
    await tx.matchPlayer.update({ where: { id: r.playerId }, data: { eloBefore: r.before, eloAfter: r.after } })
    await tx.user.update({ where: { id: r.userId }, data: { elo: { increment: r.after - r.before }, eloMatches: { increment: 1 } } })
  }
  await tx.match.update({ where: { id: matchId }, data: { eloApplied: true } })
}

/** Visszavonás: ha a befejezett meccs újra megnyílik, az ELO-t visszaadja (a változást vonja le, így későbbi meccseket sem ront el). */
export async function revertMatchElo(tx: Tx, matchId: string) {
  const m = await tx.match.findUnique({
    where: { id: matchId },
    select: { eloApplied: true, teams: { select: { players: { select: { id: true, userId: true, eloBefore: true, eloAfter: true, clubMember: { select: { userId: true } } } } } } },
  })
  if (!m?.eloApplied) return
  for (const p of m.teams.flatMap((t) => t.players)) {
    const uid = p.userId ?? p.clubMember?.userId
    if (!uid || p.eloBefore === null || p.eloAfter === null) continue
    await tx.user.update({ where: { id: uid }, data: { elo: { increment: p.eloBefore - p.eloAfter }, eloMatches: { decrement: 1 } } })
    await tx.matchPlayer.update({ where: { id: p.id }, data: { eloBefore: null, eloAfter: null } })
  }
  await tx.match.update({ where: { id: matchId }, data: { eloApplied: false } })
}