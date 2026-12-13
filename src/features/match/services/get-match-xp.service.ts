import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { xpByPlayer, type PlayerXp } from '../lib/match-xp'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'

/**
 * A meccsért járó pass-XP játékosonként (`match_players.id` → passonként XP és a boost többlete), a pass XP-eseményeiből (a tényleges jóváírás).
 * Üres, ha a meccs nem adott XP-t (nem rangsorolt, nem x01, vendég). Aki nem láthatja a meccset, annak NOT_FOUND.
 */
export const getMatchXp = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id }))
  .handler(async ({ data, context: { me } }): Promise<Record<string, PlayerXp[]>> => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'view')

    // ACTION
    const [events, players] = await Promise.all([
      prisma.passXpEvent.findMany({ where: { matchId: data.matchId }, select: { userId: true, passId: true, amount: true, base: true } }),
      prisma.matchPlayer.findMany({ where: { matchId: data.matchId }, select: { id: true, userId: true, clubMember: { select: { userId: true } } } }),
    ])
    return xpByPlayer(
      events,
      players.map((p) => ({ id: p.id, userId: p.userId ?? p.clubMember?.userId ?? null })),
    )
  })