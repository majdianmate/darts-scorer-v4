import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import { isBettingOpen } from '../lib/window'
import { betRelation } from '../server/bet-access'

/** JOIN BET: csatlakozás egy nyitott fogadáshoz: AGREE (egyetért) vagy AGAINST (ellene fogad). A szabályokat az SQL őrzi. */
export const joinBet = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ betId: z.string().uuid(), side: z.enum(['AGREE', 'AGAINST']), stake: z.number().int().min(1).max(100000) }))
  .handler(async ({ data, context: { me } }): Promise<{ ok: true }> => {
    // CHECK
    const bet = await prisma.bet.findUnique({
      where: { id: data.betId },
      select: { matchId: true, match: { select: { status: true, version: true, turns: { where: { seq: 1 }, take: 1, select: { createdAt: true } } } } },
    })
    if (!bet?.matchId || !bet.match) throw new BetError('NOT_FOUND')
    const rel = await betRelation(prisma, bet.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    if (rel.participant) throw new BetError('OWN_MATCH')
    if (!rel.eligible) throw new BetError('NOT_ELIGIBLE')
    if (!isBettingOpen({ status: bet.match.status, version: bet.match.version, firstThrowAt: bet.match.turns[0]?.createdAt ?? null })) throw new BetError('CLOSED')

    // ACTION
    try {
      await prisma.$queryRaw`SELECT public.bet_place_entry(${data.betId}::uuid, ${me}::uuid, ${data.side}::public.bet_side, ${data.stake}::int) AS entry`
    } catch (e) {
      throw BetError.fromDb(e)
    }
    return { ok: true }
  })