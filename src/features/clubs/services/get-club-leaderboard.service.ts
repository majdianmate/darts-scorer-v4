import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'

export interface LeaderRow {
  memberId: string
  userId: string
  name: string
  username: string | null
  image: string | null
  elo: number
  /** Rangsorolt meccsei összesen (0 = még nincs rangsorolva). */
  rated: number
  /** Ebben a klubban rangsorolt meccsei és győzelmei. */
  clubMatches: number
  wins: number
  /** Az utolsó klubmeccs ELO-változása. */
  lastDelta: number | null
  /** Az utolsó 5 klubmeccs (a legfrissebb elöl). */
  form: ('W' | 'L')[]
}

/**
 * GET CLUB LEADERBOARD: a klub regisztrált tagjai ELO szerint.
 *  CHECK: a hívó a klub elfogadott tagja
 *  ACTION: tagok + a klub rangsorolt meccseinek játékos-sorai (forma, győzelmek)
 */
export const getClubLeaderboard = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ clubId: z.string() }))
  .handler(async ({ data, context: { me } }): Promise<LeaderRow[]> => {
    // CHECK
    const userId = typeof me === 'string' ? me : (me as { id: string }).id
    const mine = await prisma.clubMember.findFirst({ where: { clubId: data.clubId, userId, status: 'ACCEPTED' }, select: { id: true } })
    if (!mine) throw new ClubError('NOT_FOUND')

    // ACTION
    const members = await prisma.clubMember.findMany({
      where: { clubId: data.clubId, status: 'ACCEPTED', userId: { not: null } },
      select: { id: true, userId: true, user: { select: { displayName: true, name: true, username: true, image: true, elo: true, eloMatches: true } } },
    })
    const ids = members.map((m) => m.userId).filter((u): u is string => !!u)
    const plays = ids.length
      ? await prisma.matchPlayer.findMany({
          where: { userId: { in: ids }, eloAfter: { not: null }, team: { match: { clubId: data.clubId, eloApplied: true } } },
          orderBy: { team: { match: { startedAt: 'desc' } } },
          take: 3000,
          select: { userId: true, teamId: true, eloBefore: true, eloAfter: true, team: { select: { match: { select: { winnerTeamId: true } } } } },
        })
      : []

    const byUser = new Map<string, { matches: number; wins: number; lastDelta: number | null; form: ('W' | 'L')[] }>()
    for (const p of plays) {
      if (!p.userId) continue
      const s = byUser.get(p.userId) ?? { matches: 0, wins: 0, lastDelta: null, form: [] }
      const won = p.team.match.winnerTeamId === p.teamId
      s.matches += 1
      if (won) s.wins += 1
      if (s.lastDelta === null && p.eloBefore !== null && p.eloAfter !== null) s.lastDelta = p.eloAfter - p.eloBefore
      if (s.form.length < 5) s.form.push(won ? 'W' : 'L')
      byUser.set(p.userId, s)
    }

    return members
      .flatMap((m): LeaderRow[] => {
        if (!m.userId || !m.user) return []
        const s = byUser.get(m.userId)
        return [{
          memberId: m.id,
          userId: m.userId,
          name: m.user.displayName ?? m.user.name,
          username: m.user.username,
          image: m.user.image,
          elo: m.user.elo,
          rated: m.user.eloMatches,
          clubMatches: s?.matches ?? 0,
          wins: s?.wins ?? 0,
          lastDelta: s?.lastDelta ?? null,
          form: s?.form ?? [],
        }]
      })
      .sort((a, b) => Number(b.rated > 0) - Number(a.rated > 0) || b.elo - a.elo || b.rated - a.rated || a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
  })