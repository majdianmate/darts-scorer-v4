import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PassError } from '../errors/pass-error'
import { activateBoost } from '../server/boost'

/** ACTIVATE BOOST: egy XP Boost elhasználása a saját készletből; a válasz a lejárat (ISO). A szabályokat a szerver tartja (`server/boost.ts`). */
export const activateBoostFn = createServerFn({ method: 'POST' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<{ until: string }> => {
    try {
      const until = await prisma.$transaction((tx) => activateBoost(tx, me))
      return { until: until.toISOString() }
    } catch (e) {
      throw PassError.is(e) ? e : PassError.from(e)
    }
  })