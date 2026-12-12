import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { authed } from '#/features/clubs/server/authed'
import type { X01State } from '../engine/x01'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'
import { headSelect, toHead } from '../server/match-select'

/**
 * SET TURN: hibajavítás: a kiválasztott csapat (és játékos) dob most. A sorrend onnan folytatódik (a következő kör után
 * a kiválasztott utáni csapat / játékos jön). Nem jön létre kör, a `version` nem változik (a következő kör sorszáma
 * ugyanaz marad); a visszavonás az előző kör állapotát állítja vissza, a kézi váltás ilyenkor eltűnik.
 * Csak folyamatban lévő, már elindított meccsen (van kezdő csapat) és csak annak, aki pontot vihet be.
 */
export const setTurn = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id, teamId: id, playerId: id.optional() }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'score')

    // ACTION
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`

      const m = await tx.match.findUnique({ where: { id: data.matchId }, select: { status: true, state: true } })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status !== 'ONGOING') throw new MatchError('MATCH_LOCKED')
      if (!m.state) throw new MatchError('NO_STARTER')

      const state = m.state as unknown as X01State
      const team = state.teams.find((t) => t.id === data.teamId)
      if (!team) throw new MatchError('INVALID_MATCH')

      let cursor = team.cursor % team.players.length
      if (data.playerId) {
        const i = team.players.indexOf(data.playerId)
        if (i < 0) throw new MatchError('INVALID_MATCH')
        cursor = i
      }
      const playerId = team.players[cursor]!

      // Már ő dob: nincs mit váltani
      if (state.currentTeamId === team.id && state.currentPlayerId === playerId && team.cursor === cursor) {
        return toHead(await tx.match.findUniqueOrThrow({ where: { id: data.matchId }, select: headSelect }))
      }

      const next: X01State = {
        ...state,
        currentTeamId: team.id,
        currentPlayerId: playerId,
        teams: state.teams.map((t) => (t.id === team.id ? { ...t, cursor } : t)),
      }

      const head = await tx.match.update({
        where: { id: data.matchId },
        data: { state: next as unknown as Prisma.InputJsonObject, currentTeamId: team.id },
        select: headSelect,
      })
      return toHead(head)
    })
  })