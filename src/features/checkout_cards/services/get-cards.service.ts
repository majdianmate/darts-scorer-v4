import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import type { OwnedCard, StoredDart } from '../lib/checkout-cards'

/** GET CARDS: a saját kiszálló kártyák (érték, példányszám, az első kiszállás ideje és hogyan dobta). */
export const getCards = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<OwnedCard[]> => {
    const [cards, awards] = await Promise.all([
      prisma.checkoutCard.findMany({ where: { userId: me }, orderBy: { value: 'asc' }, select: { value: true, count: true, firstAt: true } }),
      prisma.checkoutCardAward.findMany({ where: { userId: me }, orderBy: { createdAt: 'asc' }, select: { value: true, darts: true, dartsThrown: true } }),
    ])
    // Az első kiszállás adja a kártya "hogyan dobta" sorát (a visszavonás után is helyes, mert az awards sorokból számolódik)
    const first = new Map<number, (typeof awards)[number]>()
    for (const a of awards) if (!first.has(a.value)) first.set(a.value, a)
    return cards.map((c: (typeof cards)[number]) => {
      const a = first.get(c.value)
      return {
        value: c.value,
        count: c.count,
        firstAt: c.firstAt.toISOString(),
        darts: Array.isArray(a?.darts) ? (a.darts as unknown as StoredDart[]) : null,
        dartsThrown: a?.dartsThrown ?? null,
      }
    })
  })