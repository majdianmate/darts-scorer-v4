import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { matchListSelect } from '../server/match-selects'

/** GET MY MATCHES: amit te hoztál létre, vagy amiben játékosként szerepelsz (legújabb elöl). */
export const getMyMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }) => {
    // ACTION
    return prisma.match.findMany({
      where: { OR: [{ createdById: me }, { teams: { some: { players: { some: { userId: me } } } } }] },
      orderBy: { startedAt: 'desc' },
      take: 100,
      select: matchListSelect,
    })
  })