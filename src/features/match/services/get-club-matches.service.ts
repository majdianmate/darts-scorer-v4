import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { id } from '../schemas/primitives'
import { assertClubMember } from '../server/match-checks'
import { listSelect, toListItem } from '../server/match-list-select'

/** GET CLUB MATCHES: a klub meccsei (legújabb elöl, legfeljebb 100); bármelyik elfogadott klubtag láthatja. */
export const getClubMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ clubId: id }))
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await assertClubMember(data.clubId, me)

    // ACTION
    const rows = await prisma.match.findMany({ where: { clubId: data.clubId }, orderBy: { startedAt: 'desc' }, take: 100, select: listSelect })
    return rows.map(toListItem)
  })