import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { DashboardError } from '../errors/dashboard-error'

export interface DashboardMatch {
  id: string
  won: boolean
  endedAt: string | null
  club: { name: string; color: string } | null
  teams: { id: string; name: string; color: string; legs: number }[]
  myTeamId: string
  /** A meccs ELO-változása; null = nem volt rangsorolt. */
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
  /** Az utolsó 10 befejezett meccs (a legfrissebb elöl). */
  form: ('W' | 'L')[]
  /** Az utolsó (legfeljebb 30) befejezett meccs száma és a győzelmek. */
  played: number
  wins: number
  recent: DashboardMatch[]
}

/** GET DASHBOARD: a user ELO-ja, formája és az utolsó meccsei. */
export const getDashboard = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<DashboardData> => {
    const user = await prisma.user.findUnique({ where: { id: me }, select: { displayName: true, name: true, elo: true, eloMatches: true } })
    if (!user) throw new DashboardError('NOT_FOUND')

    const rows = await prisma.matchPlayer.findMany({
      where: { userId: me, match: { status: 'ENDED' } },
      orderBy: { match: { endedAt: 'desc' } },
      take: 30,
      select: {
        teamId: true,
        eloBefore: true,
        eloAfter: true,
        match: {
          select: {
            id: true,
            endedAt: true,
            winnerTeamId: true,
            club: { select: { name: true, color: true } },
            teams: { orderBy: { position: 'asc' }, select: { id: true, name: true, color: true } },
            legs: { select: { winnerTeamId: true } },
          },
        },
      },
    })

    const recent: DashboardMatch[] = rows.map((r) => {
      const m = r.match
      return {
        id: m.id,
        won: m.winnerTeamId === r.teamId,
        endedAt: m.endedAt ? m.endedAt.toISOString() : null,
        club: m.club,
        teams: m.teams.map((t) => ({ ...t, legs: m.legs.filter((l) => l.winnerTeamId === t.id).length })),
        myTeamId: r.teamId,
        delta: r.eloBefore !== null && r.eloAfter !== null ? r.eloAfter - r.eloBefore : null,
      }
    })

    const rated = rows.filter((r) => r.eloAfter !== null)
    return {
      name: user.displayName || user.name,
      elo: user.elo,
      rated: user.eloMatches,
      trend: rated.slice(0, 15).reverse().map((r) => r.eloAfter as number),
      lastDelta: recent.find((m) => m.delta !== null)?.delta ?? null,
      form: recent.slice(0, 10).map((m) => (m.won ? 'W' : 'L')),
      played: recent.length,
      wins: recent.filter((m) => m.won).length,
      recent: recent.slice(0, 5),
    }
  })