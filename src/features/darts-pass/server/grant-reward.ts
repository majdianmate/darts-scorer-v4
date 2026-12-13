import type { Prisma } from '#/generated/prisma/client'
import { getItem } from '#/features/shop/lib/catalog'
import { PassError } from '../errors/pass-error'
import { DUPLICATE_REFUND_PERCENT } from '../lib/passes'
import type { PassReward } from '../lib/types'

type Tx = Prisma.TransactionClient

/** Mi történt az átvételkor (a kliens ebből mutatja az üzenetet). */
export type RewardSummary =
  | { kind: 'wolfram'; amount: number }
  | { kind: 'item'; itemId: string; qty: number }
  /** A kozmetikum már megvolt: Wolfram járt helyette. */
  | { kind: 'duplicate'; itemId: string; wolfram: number }

/** Wolfram jóváírása a meglévő `wallet_apply`-jal (ugyanazzal a `ref`-fel másodszor nem fizet). */
async function payWolfram(tx: Tx, userId: string, amount: number, reason: string, ref: string): Promise<void> {
  await tx.$queryRaw`SELECT public.wallet_apply(${userId}::uuid, ${amount}::int, 'ADJUST'::public.currency_kind, ${reason}, NULL::uuid, NULL::uuid, ${ref}) AS balance`
}

/** Egy tétel a készletbe. A fogyóeszköz (stackable) darabszáma nő; a kozmetikum csak egyszer lehet meg: 'owned', ha már megvan. */
async function giveItem(tx: Tx, userId: string, itemId: string, qty: number): Promise<'given' | 'owned'> {
  const item = getItem(itemId)
  if (!item) throw new PassError('UNKNOWN')
  const cur = await tx.userItem.findFirst({ where: { userId, itemId }, select: { qty: true } })
  if (!cur) {
    await tx.userItem.create({ data: { userId, itemId, qty: item.stackable ? qty : 1 } })
    return 'given'
  }
  if (item.stackable) {
    await tx.userItem.updateMany({ where: { userId, itemId }, data: { qty: { increment: qty } } })
    return 'given'
  }
  // Nem halmozható, de a sor létezik 0 darabbal (korábban elhasznált): újra a miénk
  if (cur.qty <= 0) {
    await tx.userItem.updateMany({ where: { userId, itemId }, data: { qty: 1 } })
    return 'given'
  }
  return 'owned'
}

/** A jutalom szövege a `pass_claims.reward` oszlopba (naplózás). */
export function rewardLabel(reward: PassReward, choice?: string): string {
  switch (reward.kind) {
    case 'wolfram':
      return `wolfram:${reward.amount}`
    case 'item':
      return `item:${reward.itemId}${reward.qty && reward.qty > 1 ? `x${reward.qty}` : ''}`
    case 'choice':
      return `choice:${choice ?? ''}`
    case 'soon':
      return `soon:${reward.label}`
  }
}

/**
 * Egy jutalom átadása (a claim tranzakciójában). A `ref` a Wolframhoz kell (egyedi: másodszor nem fizet).
 * Ha egy kozmetikum már megvan, a `DUPLICATE_REFUND_PERCENT`-nyi Wolfram jár a tétel árából.
 */
export async function grantReward(tx: Tx, a: { userId: string; reward: PassReward; choice?: string; ref: string; label: string }): Promise<RewardSummary> {
  const { userId, reward, ref } = a
  const grantItem = async (itemId: string, qty: number): Promise<RewardSummary> => {
    const got = await giveItem(tx, userId, itemId, qty)
    if (got === 'given') return { kind: 'item', itemId, qty }
    const refund = Math.max(1, Math.floor(((getItem(itemId)?.price ?? 0) * DUPLICATE_REFUND_PERCENT) / 100))
    await payWolfram(tx, userId, refund, `Darts Pass: ${a.label} (duplicate)`, ref)
    return { kind: 'duplicate', itemId, wolfram: refund }
  }

  switch (reward.kind) {
    case 'wolfram':
      await payWolfram(tx, userId, reward.amount, `Darts Pass: ${a.label}`, ref)
      return { kind: 'wolfram', amount: reward.amount }
    case 'item':
      return grantItem(reward.itemId, reward.qty ?? 1)
    case 'choice': {
      if (!a.choice || !reward.options.includes(a.choice)) throw new PassError('CHOICE_REQUIRED')
      return grantItem(a.choice, 1)
    }
    case 'soon':
      throw new PassError('NOT_AVAILABLE_YET')
  }
}