import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'

export interface DashboardMatch {
  id: string
  won: boolean
  endedAt: Date | null
  club: { name: string; color: string } | null
  teams: { id: string; name: string; color: string; legs: number }[]
  myTeamId: string
  delta: number | null
}

export interface DashboardData {
  name: string
  elo: number
  /** Rangsorolt meccsek száma. */
  rated: number
  /** Az ELO alakulása (régi → új, legfeljebb 15). */
  trend: number[]
  lastDelta: number | null
  /** Az utolsó 10 meccs (a legfrissebb elöl). */
  form: ('W' | 'L')[]
  /** Az utolsó 30 befejezett meccs. */
  played: number
  wins: number
  recent: DashboardMatch[]
}

/** Dashboard: a user ELO-ja, formája és az utolsó meccsei. */
export const getDashboard = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<DashboardData> => {
    const userId = typeof me === 'string' ? me : (me as { id: string }).id
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { displayName: true, name: true, elo: true, eloMatches: true } })
    if (!user) throw new ClubError('NOT_FOUND')

    const rows = await prisma.matchPlayer.findMany({
      where: { userId, team: { match: { status: 'ENDED' } } },
      orderBy: { team: { match: { endedAt: 'desc' } } },
      take: 30,
      select: {
        teamId: true,
        eloBefore: true,
        eloAfter: true,
        team: {
          select: {
            match: {
              select: {
                id: true,
                endedAt: true,
                winnerTeamId: true,
                club: { select: { name: true, color: true } },
                teams: { orderBy: { order: 'asc' }, select: { id: true, name: true, color: true } },
                legs: { select: { winnerTeamId: true } },
              },
            },
          },
        },
      },
    })

    const recent: DashboardMatch[] = rows.map((r) => {
      const m = r.team.match
      return {
        id: m.id,
        won: m.winnerTeamId === r.teamId,
        endedAt: m.endedAt,
        club: m.club,
        teams: m.teams.map((t) => ({ ...t, legs: m.legs.filter((l) => l.winnerTeamId === t.id).length })),
        myTeamId: r.teamId,
        delta: r.eloBefore !== null && r.eloAfter !== null ? r.eloAfter - r.eloBefore : null,
      }
    })

    const ratedRows = rows.filter((r) => r.eloAfter !== null)
    return {
      name: user.displayName ?? user.name,
      elo: user.elo,
      rated: user.eloMatches,
      trend: ratedRows.slice(0, 15).reverse().map((r) => r.eloAfter as number),
      lastDelta: recent.find((m) => m.delta !== null)?.delta ?? null,
      form: recent.slice(0, 10).map((m) => (m.won ? 'W' : 'L')),
      played: recent.length,
      wins: recent.filter((m) => m.won).length,
      recent: recent.slice(0, 5),
    }
  })