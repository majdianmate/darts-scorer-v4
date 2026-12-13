import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PassError } from '../errors/pass-error'
import { PASS_IDS } from '../lib/passes'
import { buyPremium } from '../server/buy-premium'

/** BUY PREMIUM: a prémium megvásárlása Wolframért (az árat a regiszter adja). Egy tranzakció: a levonás és a prémium együtt jön. */
export const buyPremiumFn = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ passId: z.enum(PASS_IDS) }))
  .handler(async ({ data, context: { me } }): Promise<{ ok: true }> => {
    try {
      await prisma.$transaction((tx) => buyPremium(tx, me, data.passId))
      return { ok: true }
    } catch (e) {
      if (PassError.is(e)) throw e
      throw PassError.fromDb(e)
    }
  })