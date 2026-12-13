import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { authed } from '#/features/clubs/server/authed'
import { revertMatchRewards } from '#/features/wallet/server/match-rewards'
import { ENGINES } from '../engine/engines'
import type { X01State } from '../engine/x01'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { revertMatchElo } from '../server/apply-elo'
import { requireMatchAccess } from '../server/match-access'
import { headSelect, toHead } from '../server/match-select'
import { parseSettings } from '../settings/stored'
import { revertCheckoutCards } from '#/features/checkout_cards/server/award-checkout-cards'
import { revertMatchXp } from '#/features/darts-pass/server/pass-xp'

/**
 * UNDO VISIT: az utolsó kör visszavonása. A meccs állapota az előző kör `state_after`-je (ha nincs előző, a kezdőállapot),
 * így nincs újraszámolás. A leg-sorok az állapothoz igazodnak: a későbbi legek törlődnek, az aktuális leg újra nyitott.
 * A lezárt meccs is visszavonható (újra folyamatban lesz): ilyenkor a jóváírt ELO és a kifizetett Wolfram jutalom visszakerül.
 */
export const undoVisit = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id, expectedVersion: z.number().int().min(0) }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'score')

    // ACTION
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`

      const m = await tx.match.findUnique({
        where: { id: data.matchId },
        select: {
          gameMode: true,
          settings: true,
          status: true,
          version: true,
          startingTeamId: true,
          teams: { orderBy: { position: 'asc' }, select: { id: true, players: { orderBy: { position: 'asc' }, select: { id: true } } } },
        },
      })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status === 'ABANDONED') throw new MatchError('MATCH_LOCKED')
      if (m.version !== data.expectedVersion) throw new MatchError('OUT_OF_SYNC')

      const last = await tx.turn.findFirst({ where: { matchId: data.matchId }, orderBy: { seq: 'desc' }, select: { id: true } })
      if (!last) throw new MatchError('NOTHING_TO_UNDO')
      // Lezárt meccs újranyitása: a már jóváírt ELO-t és a kifizetett Wolfram jutalmat visszaadjuk (a meccs a következő lezáráskor újra számolódik)
      const wasEnded = m.status === 'ENDED'
      if (wasEnded) {
        await revertMatchElo(tx, data.matchId)
        await revertMatchXp(tx, data.matchId)
      }
      await tx.turn.delete({ where: { id: last.id } })

      const settings = parseSettings(m.gameMode, m.settings)
      const previous = await tx.turn.findFirst({ where: { matchId: data.matchId }, orderBy: { seq: 'desc' }, select: { stateAfter: true } })
      let state: X01State
      if (previous) {
        state = previous.stateAfter as unknown as X01State
      } else {
        if (!m.startingTeamId) throw new MatchError('INVALID_MATCH')
        state = ENGINES[settings.mode].initialState(
          m.teams.map((t) => ({ id: t.id, players: t.players.map((p) => p.id) })),
          m.startingTeamId,
          settings.game as never,
        )
      }

      // A visszavont (újranyitott) leg és az azutáni legek kiszálló kártyái visszavonódnak
      await revertCheckoutCards(tx, data.matchId, state.legNumber)
      await tx.leg.deleteMany({ where: { matchId: data.matchId, number: { gt: state.legNumber } } })
      await tx.leg.update({
        where: { matchId_number: { matchId: data.matchId, number: state.legNumber } },
        data: { endedAt: null, winnerTeamId: null },
      })

      const head = await tx.match.update({
        where: { id: data.matchId },
        data: {
          state: state as unknown as Prisma.InputJsonObject,
          version: state.version,
          currentTeamId: state.currentTeamId,
          status: 'ONGOING',
          winnerTeamId: null,
          endedAt: null,
        },
        select: headSelect,
      })

      return { head: toHead(head), removedTurnId: last.id, reopened: wasEnded }
    })
  })