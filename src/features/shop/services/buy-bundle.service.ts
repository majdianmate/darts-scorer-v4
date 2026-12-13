import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { ShopError } from '../errors/shop-error'
import { bundleItems, bundlePrice, getBundle } from '../lib/catalog'

export const buyBundleSchema = z.object({ bundleId: z.string().min(1).max(64) })

/** BUY BUNDLE: egy összegért a bundle összes tétele, ami még nincs meg (az ár a katalógusból, az SQL `shop_buy_bundle` intézi). */
export const buyBundle = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(buyBundleSchema)
  .handler(async ({ data, context: { me } }): Promise<{ balance: number }> => {
    const bundle = getBundle(data.bundleId)
    if (!bundle) throw new ShopError('UNKNOWN_ITEM')
    if (bundleItems(bundle).some((i) => i.passOnly)) throw new ShopError('NOT_FOR_SALE')
    let rows: { balance: number }[]
    try {
      rows = await prisma.$queryRaw<{ balance: number }[]>`SELECT public.shop_buy_bundle(${me}::uuid, ${bundle.id}::text, ${bundlePrice(bundle)}::int, ${bundle.itemIds}::text[]) AS balance`
    } catch (e) {
      throw ShopError.fromDb(e)
    }
    return { balance: rows[0]?.balance ?? 0 }
  })