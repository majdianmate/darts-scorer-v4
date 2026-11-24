import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { id } from '#/features/clubs/schemas/club.schemas'

/**
 * USER ELOK: a megadott userek ELO-ja ({ [userId]: elo }).
 *  - csak te és az elfogadott barátaid ELO-ját adja vissza, másokét nem
 */
export const getUserElos = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ ids: z.array(id).max(100) }))
  .handler(async ({ data, context: { me } }): Promise<Record<string, number>> => {
    const userId = typeof me === 'string' ? me : (me as { id: string }).id

    // CHECK: csak a saját és a barátok adata
    const friendships = await prisma.friendship.findMany({
      where: { status: 'ACCEPTED', OR: [{ requesterId: userId }, { addresseeId: userId }] },
      select: { requesterId: true, addresseeId: true },
    })
    const allowed = new Set<string>([userId])
    for (const f of friendships) allowed.add(f.requesterId === userId ? f.addresseeId : f.requesterId)
    const wanted = data.ids.filter((i) => allowed.has(i))
    if (wanted.length === 0) return {}

    // ACTION
    const rows = await prisma.user.findMany({ where: { id: { in: wanted } }, select: { id: true, elo: true } })
    return Object.fromEntries(rows.map((r) => [r.id, r.elo]))
  })