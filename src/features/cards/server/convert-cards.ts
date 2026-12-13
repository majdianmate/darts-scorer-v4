import { randomUUID } from 'node:crypto'
import type { Prisma } from '#/generated/prisma/client'
import { CardError } from '../errors/card-error'
import { duplicateWolfram } from '../lib/checkout-cards'

type Tx = Prisma.TransactionClient

export interface ConvertResult {
  copies: number
  wolfram: number
  balance: number
}

/**
 * Felesleges példányok Wolframra váltása (a hívó tranzakciójában). `value` megadva: annak a kártyának a feleslege; nélküle az összesé.
 * Mindig marad 1 példány. A példányszámot feltételesen írja (`count` változatlan), így két egyszerre érkező váltás közül
 * csak az egyik fizet (a másik már nem talál felesleget). A Wolfram a wallet_apply-n megy, minden váltás külön kulccsal.
 */
export async function convertSpareCards(tx: Tx, userId: string, value?: number): Promise<ConvertResult> {
  const rows = await tx.checkoutCard.findMany({ where: { userId, count: { gt: 1 }, ...(value === undefined ? {} : { value }) }, select: { value: true, count: true } })

  let copies = 0
  let wolfram = 0
  for (const r of rows) {
    const done = await tx.checkoutCard.updateMany({ where: { userId, value: r.value, count: r.count }, data: { count: 1 } })
    if (done.count === 1) {
      copies += r.count - 1
      wolfram += (r.count - 1) * duplicateWolfram(r.value)
    }
  }
  if (copies === 0) throw new CardError('NOTHING_TO_CONVERT')

  const reason = `Checkout cards converted: ${copies} spare`
  const res = await tx.$queryRaw<{ balance: number }[]>`SELECT public.wallet_apply(${userId}::uuid, ${wolfram}::int, 'ADJUST'::public.currency_kind, ${reason}, NULL::uuid, NULL::uuid, ${`card-convert:${randomUUID()}`}) AS balance`
  return { copies, wolfram, balance: Number(res[0]?.balance ?? 0) }
}