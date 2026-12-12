import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { ShopError } from '../errors/shop-error'
import { getItem, parseEquipped, slotOf } from '../lib/catalog'
import { SLOTS, type Equipped } from '../lib/types'

export const equipSchema = z.object({
  slot: z.enum(SLOTS),
  /** null = a slot kiürítése. */
  itemId: z.string().min(1).max(64).nullable(),
})

/** EQUIP ITEM: egy slot felvétele / levétele. A típus-slot egyezést itt ellenőrizzük, a birtoklást az SQL `shop_equip`. */
export const equipItem = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(equipSchema)
  .handler(async ({ data, context: { me } }): Promise<{ equipped: Equipped }> => {
    if (data.itemId !== null) {
      const item = getItem(data.itemId)
      if (!item) throw new ShopError('UNKNOWN_ITEM')
      const slot = slotOf(item.type)
      if (!slot) throw new ShopError('NOT_EQUIPPABLE')
      if (slot !== data.slot) throw new ShopError('WRONG_SLOT')
    }
    let rows: { equipped: unknown }[]
    try {
      rows = await prisma.$queryRaw<{ equipped: unknown }[]>`SELECT public.shop_equip(${me}::uuid, ${data.slot}::text, ${data.itemId}::text) AS equipped`
    } catch (e) {
      throw ShopError.fromDb(e)
    }
    return { equipped: parseEquipped(rows[0]?.equipped) }
  })