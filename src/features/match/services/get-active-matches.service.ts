import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { listSelect, toListItem } from '../server/match-list-select'

/** GET ACTIVE MATCHES: a belépett user élő meccsei (amiben játszik, vagy amit ő hozott létre), legújabb elöl. */
export const getActiveMatches = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }) => {
    const rows = await prisma.match.findMany({
      where: { status: 'ONGOING', OR: [{ createdById: me }, { players: { some: { userId: me } } }] },
      orderBy: { startedAt: 'desc' },
      take: 10,
      select: listSelect,
    })
    return rows.map(toListItem)
  })