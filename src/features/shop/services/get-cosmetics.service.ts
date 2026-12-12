import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { parseEquipped } from '../lib/catalog'
import type { Equipped } from '../lib/types'

/** GET COSMETICS: több játékos felvett tételei egy kérésben (nyilvános adat: a keret és a címke mindenkinek látszik). */
export const getCosmetics = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ ids: z.array(z.string().min(1)).min(1).max(100) }))
  .handler(async ({ data }): Promise<Record<string, Equipped>> => {
    const rows = await prisma.user.findMany({ where: { id: { in: data.ids } }, select: { id: true, equipped: true } })
    return Object.fromEntries(rows.map((r) => [r.id, parseEquipped(r.equipped)]))
  })
