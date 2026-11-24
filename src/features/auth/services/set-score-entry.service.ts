import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { SCORE_ENTRIES } from '../lib/score-entry'

/** SET SCORE ENTRY: a user saját pontbeviteli módja (minden meccsen ez jelenik meg neki). */
export const setScoreEntry = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ scoreEntry: z.enum(SCORE_ENTRIES) }))
  .handler(async ({ data, context: { me } }) => {
    // ACTION
    await prisma.user.update({ where: { id: me }, data: { scoreEntry: data.scoreEntry } })
    return { scoreEntry: data.scoreEntry }
  })