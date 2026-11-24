import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { getClubMatchesSchema } from '#/features/matches/schemas/match-query.schemas'
import { matchListSelect } from '#/features/matches/server/match-selects'
import { requireRole } from '../../clubs/server/club-checks'

/** GET CLUB MATCHES: a klub meccsei, bármelyik (elfogadott) klubtag láthatja. */
export const getClubMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(getClubMatchesSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireRole(data.clubId, me, 'MEMBER')

    // ACTION
    return prisma.match.findMany({
      where: { clubId: data.clubId },
      orderBy: { startedAt: 'desc' },
      take: 100,
      select: matchListSelect,
    })
  })