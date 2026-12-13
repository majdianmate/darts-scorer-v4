import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { ShopError } from '../errors/shop-error'
import { getItem } from '../lib/catalog'

export const buyItemSchema = z.object({ itemId: z.string().min(1).max(64) })

/** BUY ITEM: egy tétel megvétele. Az árat a katalógus adja, nem a kliens; a levonást és a birtoklást az SQL `shop_buy` intézi. */
export const buyItem = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(buyItemSchema)
  .handler(async ({ data, context: { me } }): Promise<{ balance: number }> => {
    const item = getItem(data.itemId)
    if (!item) throw new ShopError('UNKNOWN_ITEM')
    if (item.passOnly) throw new ShopError('NOT_FOR_SALE')
    let rows: { balance: number }[]
    try {
      rows = await prisma.$queryRaw<{ balance: number }[]>`SELECT public.shop_buy(${me}::uuid, ${item.id}::text, ${item.price}::int, ${item.stackable === true}::boolean) AS balance`
    } catch (e) {
      throw ShopError.fromDb(e)
    }
    return { balance: rows[0]?.balance ?? 0 }
  })