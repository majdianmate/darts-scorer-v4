import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { requireMatchAccess } from '../server/match-access'
import { matchViewSelect, toMatchView } from '../server/match-select'

/** A meccs oldalának adatai. Aki nem láthatja a meccset, annak NOT_FOUND. */
export const getMatch = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ matchId: id }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const { canScore } = await requireMatchAccess(data.matchId, me, 'view')

    // ACTION
    const row = await prisma.match.findUnique({ where: { id: data.matchId }, select: matchViewSelect })
    if (!row) throw new MatchError('NOT_FOUND')
    const viewer = await prisma.user.findUnique({ where: { id: me }, select: { scoreEntry: true } })
    return toMatchView(row, canScore, viewer?.scoreEntry ?? null)
  })