import type { Prisma } from '#/generated/prisma/client'
import { PassError } from '../errors/pass-error'
import { extendBoost, XP_BOOST_ITEM_ID } from '../lib/boost'
import { PASS_IDS } from '../lib/passes'

type Tx = Prisma.TransactionClient

/**
 * XP Boost aktiválása (a hívó tranzakciójában): elfogy egy darab a készletből (feltételes frissítés: versenyhelyzetben sem megy mínuszba),
 * és MINDEN passon a közös lejáratig (`pass_progress.boost_until`) boostolt az XP. Ha még él egy boost, a lejárathoz ad hozzá.
 */
export async function activateBoost(tx: Tx, userId: string): Promise<Date> {
  const used = await tx.userItem.updateMany({ where: { userId, itemId: XP_BOOST_ITEM_ID, qty: { gt: 0 } }, data: { qty: { decrement: 1 } } })
  if (used.count === 0) throw new PassError('NO_BOOST')
  const rows = await tx.passProgress.findMany({ where: { userId }, select: { boostUntil: true } })
  const latest = rows.reduce<Date | null>((m, r) => (r.boostUntil && (!m || r.boostUntil > m) ? r.boostUntil : m), null)
  const until = extendBoost(latest)
  for (const passId of PASS_IDS) {
    await tx.passProgress.upsert({ where: { userId_passId: { userId, passId } }, create: { userId, passId, xp: 0, boostUntil: until }, update: { boostUntil: until } })
  }
  return until
}