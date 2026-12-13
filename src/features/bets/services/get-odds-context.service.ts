import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { BetError } from '../errors/bet-error'
import type { OddsContext } from '../lib/odds'
import { betRelation } from '../server/bet-access'
import { loadOddsContext } from '../server/odds-context'

const METRICS = ['WINNER', 'FINAL_LEGS', 'HIGHEST_CHECKOUT', 'AVERAGE', 'CHECKOUT_PCT', 'DARTS_THROWN', 'SCORES_100', 'HAS_180'] as const

/**
 * GET ODDS CONTEXT: a szorzó kiszámításához kell statisztika egy állításhoz (az alany előélete, győzelmi esély, 180-ráta).
 * A kliens ebből a választott határral helyben számolja a szorzót (lib/odds.ts), ezért nem kell minden számnál újra lekérni.
 */
export const getOddsContext = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ matchId: z.string().uuid(), kind: z.enum(['MATCH', 'TEAM', 'PLAYER']), subjectId: z.string().uuid().optional(), metric: z.enum(METRICS) }))
  .handler(async ({ data, context: { me } }): Promise<OddsContext> => {
    const rel = await betRelation(prisma, data.matchId, me)
    if (!rel?.visible) throw new BetError('NOT_FOUND')
    return loadOddsContext(prisma, { matchId: data.matchId, kind: data.kind, subjectId: data.subjectId ?? null, metric: data.metric })
  })