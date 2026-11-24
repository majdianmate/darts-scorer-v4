import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { matchListSelect } from '../server/match-selects'

/** A belépett user élő meccsei: amiben játszik, vagy amit ő hozott létre. */
export const getActiveMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }) => {
    const userId = typeof me === 'string' ? me : (me as { id: string }).id
    return prisma.match.findMany({
      where: {
        status: 'ONGOING',
        OR: [{ createdById: userId }, { teams: { some: { players: { some: { userId } } } } }],
      },
      orderBy: { startedAt: 'desc' },
      take: 10,
      select: matchListSelect,
    })
  })