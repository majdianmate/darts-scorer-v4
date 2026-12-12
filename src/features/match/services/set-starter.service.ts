import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { authed } from '#/features/clubs/server/authed'
import { ENGINES } from '../engine/engines'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'
import { headSelect, toHead } from '../server/match-select'
import { parseSettings } from '../settings/stored'

/**
 * SET STARTER: a kezdő csapat kiválasztása bull-off kezdőnél (a meccs létrehozásakor még nem dőlt el).
 * Egyszer állítható: létrehozza a kezdőállapotot és az 1. leget. Ha már van kezdő csapat, MATCH_LOCKED.
 */
export const setStarter = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id, teamId: id }))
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
          startingTeamId: true,
          teams: { orderBy: { position: 'asc' }, select: { id: true, players: { orderBy: { position: 'asc' }, select: { id: true } } } },
        },
      })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status !== 'ONGOING' || m.startingTeamId) throw new MatchError('MATCH_LOCKED')
      if (!m.teams.some((t) => t.id === data.teamId)) throw new MatchError('INVALID_MATCH')

      const settings = parseSettings(m.gameMode, m.settings)
      const state = ENGINES[settings.mode].initialState(
        m.teams.map((t) => ({ id: t.id, players: t.players.map((p) => p.id) })),
        data.teamId,
        settings.game as never,
      )

      await tx.leg.create({ data: { matchId: data.matchId, number: 1, startingTeamId: data.teamId } })
      const head = await tx.match.update({
        where: { id: data.matchId },
        data: { startingTeamId: data.teamId, currentTeamId: data.teamId, state: state as unknown as Prisma.InputJsonObject },
        select: headSelect,
      })
      return toHead(head)
    })
  })