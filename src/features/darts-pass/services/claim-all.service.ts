import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PassError } from '../errors/pass-error'
import { PASS_IDS } from '../lib/passes'
import { claimAllRewards, type ClaimAllResult } from '../server/claim-reward'

/** CLAIM ALL: minden átvehető jutalom egyszerre (a választós és a még nem elérhető jutalom kimarad). Egy tranzakció: vagy mind, vagy semmi. */
export const claimAll = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ passId: z.enum(PASS_IDS) }))
  .handler(async ({ data, context: { me } }): Promise<ClaimAllResult> => {
    try {
      return await prisma.$transaction((tx) => claimAllRewards(tx, me, data.passId))
    } catch (e) {
      throw PassError.is(e) ? e : PassError.from(e)
    }
  })