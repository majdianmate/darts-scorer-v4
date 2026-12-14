import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { PassError } from '../errors/pass-error'
import { PASS_IDS } from '../lib/passes'
import { TRACKS } from '../lib/types'
import { claimReward, type ClaimResult } from '../server/claim-reward'

export const claimRewardSchema = z.object({
  passId: z.enum(PASS_IDS),
  /** 0 = a kezdő ajándék, 1..maxLevel = a szintek jutalmai. */
  level: z.number().int().min(0).max(100),
  track: z.enum(TRACKS),
  /** Választós jutalomnál a választott tétel. */
  choice: z.string().min(1).max(64).optional(),
})

/** CLAIM REWARD: egy jutalom átvétele. Mindent a szerver dönt el (szint, prémium, dupla átvétel), a kliens csak kéri. */
export const claimRewardFn = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(claimRewardSchema)
  .handler(async ({ data, context: { me } }): Promise<ClaimResult> => {
    try {
      return await prisma.$transaction((tx) => claimReward(tx, { userId: me, ...data }))
    } catch (e) {
      throw PassError.is(e) ? e : PassError.from(e)
    }
  })