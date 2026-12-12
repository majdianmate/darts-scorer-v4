import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'

/**
 * A meccsért kifizetett Wolfram játékosonként (`match_players.id` → összeg), a pénztárca-főkönyvből (a tényleges kifizetés).
 * Üres, ha a meccs nem fizetett (nem rangsorolt, vagy még nem ért véget). Aki nem láthatja a meccset, annak NOT_FOUND.
 */
export const getMatchRewards = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'view')

    // ACTION
    const [rows, players] = await Promise.all([
      prisma.currencyTransaction.findMany({ where: { matchId: data.matchId, kind: 'MATCH_REWARD' }, select: { userId: true, amount: true } }),
      prisma.matchPlayer.findMany({ where: { matchId: data.matchId }, select: { id: true, userId: true, clubMember: { select: { userId: true } } } }),
    ])
    const paid = new Map(rows.map((r) => [r.userId, r.amount]))
    const out: Record<string, number> = {}
    for (const p of players) {
      const uid = p.userId ?? p.clubMember?.userId
      const amount = uid ? paid.get(uid) : undefined
      if (amount) out[p.id] = amount
    }
    return out
  })