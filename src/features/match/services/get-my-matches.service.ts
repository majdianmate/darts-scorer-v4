import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { listSelect, toListItem } from '../server/match-list-select'

/** GET MY MATCHES: amit te hoztál létre, vagy amiben játékosként szerepelsz (legújabb elöl, legfeljebb 100). */
export const getMyMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }) => {
    const rows = await prisma.match.findMany({
      where: { OR: [{ createdById: me }, { players: { some: { userId: me } } }] },
      orderBy: { startedAt: 'desc' },
      take: 100,
      select: listSelect,
    })
    return rows.map(toListItem)
  })