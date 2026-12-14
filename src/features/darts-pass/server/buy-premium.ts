import type { Prisma } from '#/generated/prisma/client'
import { PassError } from '../errors/pass-error'
import { availability } from '../lib/availability'
import { hasPremium, passDef, type PassId } from '../lib/passes'

type Tx = Prisma.TransactionClient

/**
 * A prémium megvásárlása Wolframért (a hívó tranzakciójában). Az árat a regiszter adja, nem a kliens.
 * Az eddig elért szintek premium jutalmai azonnal átvehetők. Lejárat (`endsAt`) után nem vehető meg. Egyszer vehető meg (az entitlement kulcsa + a Wolfram `ref`-je védi).
 * Ha később pénzért vehető meg, ez a függvény cserélődik, a claim és az oldal nem változik.
 */
export async function buyPremium(tx: Tx, userId: string, passId: PassId): Promise<void> {
  if (!hasPremium(passId)) throw new PassError('NO_PREMIUM')
  // Lejárt passon már nem lehet prémiumot venni (az elért jutalmak átvehetők maradnak)
  if (availability(passDef(passId)).kind === 'ended') throw new PassError('PASS_ENDED')
  const where = { userId_passId_tier: { userId, passId, tier: 'PREMIUM' } }
  if (await tx.passEntitlement.findUnique({ where, select: { passId: true } })) throw new PassError('ALREADY_PREMIUM')

  const def = passDef(passId)
  const price = def.premiumPrice as number // hasPremium() fent garantálja
  const ref = `pass-premium:${passId}`
  const res = await tx.$queryRaw<{ balance: number | null }[]>`SELECT public.wallet_apply(${userId}::uuid, ${-price}::int, 'SPEND'::public.currency_kind, ${`${def.name} premium`}, NULL::uuid, NULL::uuid, ${ref}) AS balance`
  // A wallet_apply null-t ad, ha ezzel a ref-fel már volt fizetés: akkor is megvan a prémium
  if (res[0]?.balance === null) throw new PassError('ALREADY_PREMIUM')
  await tx.passEntitlement.create({ data: { userId, passId, tier: 'PREMIUM', source: 'WOLFRAM', ref } })
}