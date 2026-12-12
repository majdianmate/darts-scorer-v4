import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { ELO_SHIELD_ID } from '#/features/shop/lib/shield'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'
import { headSelect, toHead } from '../server/match-select'

/**
 * ACTIVATE SHIELD: a játékos a SAJÁT játékosára ELO Shieldet kapcsol a folyamatban lévő meccsen: ha veszít, az ELO-ja nem csökken.
 *  - bárki megteheti, de csak a saját játékosára és a saját készletéből (más pajzsához nem nyúlunk)
 *  - a pajzs a bekapcsoláskor elfogy (győzelemnél is); a feltételes frissítés védi a versenyhelyzettől
 *  - csak folyamatban lévő és rangsorolt meccsen (legalább két csapatban van regisztrált játékos), különben kárba menne
 *  - ismételt hívás nem von le újabb pajzsot
 */
export const activateShield = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id, playerId: id }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'view')

    // ACTION
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`

      const m = await tx.match.findUnique({
        where: { id: data.matchId },
        select: { status: true, teams: { select: { players: { select: { id: true, userId: true, eloShield: true, clubMember: { select: { userId: true } } } } } } },
      })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status !== 'ONGOING') throw new MatchError('MATCH_LOCKED')

      const userOf = (p: { userId: string | null; clubMember: { userId: string | null } | null }) => p.userId ?? p.clubMember?.userId ?? null
      const player = m.teams.flatMap((t) => t.players).find((p) => p.id === data.playerId)
      if (!player || userOf(player) !== me) throw new MatchError('FORBIDDEN')

      if (!player.eloShield) {
        if (m.teams.filter((t) => t.players.some((p) => userOf(p))).length < 2) throw new MatchError('NOT_RANKED')
        const used = await tx.userItem.updateMany({ where: { userId: me, itemId: ELO_SHIELD_ID, qty: { gt: 0 } }, data: { qty: { decrement: 1 } } })
        if (used.count === 0) throw new MatchError('NO_SHIELD')
        await tx.matchPlayer.update({ where: { id: player.id }, data: { eloShield: true } })
      }

      // A meccs "módosult" jelzése: a többi néző (realtime) ebből tölti újra a meccset, így náluk is megjelenik a pajzs
      const head = await tx.match.update({ where: { id: data.matchId }, data: { updatedAt: new Date() }, select: headSelect })
      return toHead(head)
    })
  })