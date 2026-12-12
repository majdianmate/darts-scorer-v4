import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { ShopError } from '../errors/shop-error'
import { parseEquipped } from '../lib/catalog'
import type { Equipped } from '../lib/types'

export interface OwnedItem {
  itemId: string
  qty: number
  acquiredAt: string
}

export interface Inventory {
  balance: number
  owned: OwnedItem[]
  equipped: Equipped
}

/** GET INVENTORY: az egyenleg, a birtokolt tételek (legutóbb megvett elöl) és a felvettek. */
export const getInventory = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<Inventory> => {
    const [user, items] = await Promise.all([
      prisma.user.findUnique({ where: { id: me }, select: { balance: true, equipped: true } }),
      prisma.userItem.findMany({ where: { userId: me, qty: { gt: 0 } }, orderBy: { acquiredAt: 'desc' }, select: { itemId: true, qty: true, acquiredAt: true } }),
    ])
    if (!user) throw new ShopError('USER_NOT_FOUND')
    return {
      balance: user.balance,
      equipped: parseEquipped(user.equipped),
      owned: items.map((i) => ({ itemId: i.itemId, qty: i.qty, acquiredAt: i.acquiredAt.toISOString() })),
    }
  })