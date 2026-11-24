import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { x01Config } from '../lib/match-view'
import { replayStats } from '../lib/stats/replay'
import { undoVisitSchema } from '../schemas/visit.schemas'
import { requireMatchPlayer } from '../server/match-checks'
import { matchDetailSelect } from '../server/match-selects'
import { revertMatchElo } from '../server/apply-elo'

/**
 * UNDO VISIT: az utolsó kör törlése és az állapot visszaállítása.
 *  - a dobó csapat és játékos újra soron lesz
 *  - ha a kör zárta a leget: a leg újranyílik, az üres következő leg törlődik, a lezárt meccs újra fut
 *  - a statisztika a megmaradt körökből épül újra
 */
export const undoVisit = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(undoVisitSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchPlayer(data.matchId, me)

    return prisma.$transaction(async (tx) => {
      const m = await tx.match.findUnique({ where: { id: data.matchId }, select: matchDetailSelect })
      if (!m) throw new ClubError('NOT_FOUND')
      const last = m.turns[m.turns.length - 1]
      if (!last) throw new ClubError('INVALID_MATCH', 'There is nothing to undo.')
      if (last.id !== data.turnId) throw new ClubError('INVALID_MATCH', 'The match changed in the meantime. Try again.')
      const leg = m.legs.find((l) => l.id === last.legId)
      if (!leg) throw new ClubError('INVALID_MATCH')

      // ACTION
      await revertMatchElo(tx, m.id)
      await tx.turn.delete({ where: { id: last.id } })

      let legs = m.legs
      if (leg.endedAt) {
        await tx.leg.update({ where: { id: leg.id }, data: { endedAt: null, winnerTeamId: null } })
        const next = m.legs.find((l) => l.number === leg.number + 1)
        if (next) await tx.leg.delete({ where: { id: next.id } })
        legs = m.legs.filter((l) => l.id !== next?.id).map((l) => (l.id === leg.id ? { ...l, endedAt: null, winnerTeamId: null } : l))
      }

      const cfg = x01Config(m.gameConfig)
      const engine = replayStats({
        matchId: m.id,
        roster: m,
        legs,
        turns: m.turns.slice(0, -1),
        startingScore: cfg.startingScore,
        outMode: cfg.outMode,
      })

      await tx.matchTeam.update({ where: { id: last.teamId }, data: { currentPlayerId: last.playerId } })
      await tx.match.update({
        where: { id: m.id },
        data: {
          currentTeamId: last.teamId,
          stats: engine.snapshot() as unknown as Prisma.InputJsonObject,
          ...(m.status !== 'ONGOING' ? { status: 'ONGOING' as const, endedAt: null, winnerTeamId: null } : {}),
        },
      })
      return { ok: true }
    })
  })