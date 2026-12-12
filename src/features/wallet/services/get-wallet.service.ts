import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { WalletError } from '../errors/wallet-error'
import type { CurrencyKindName } from '../lib/kinds'

/** A mai nap kulcsa budapesti idő szerint (megegyezik a wallet_claim_daily SQL-függvény `ref`-jével). */
const budapestDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Budapest' })

export interface WalletSummary {
  balance: number
  /** A mai napi jutalmat már felvette. */
  claimedToday: boolean
  /** Az összes eddigi jóváírás / levonás. */
  earned: number
  spent: number
}

export interface LedgerEntry {
  id: string
  amount: number
  balanceAfter: number
  kind: CurrencyKindName
  reason: string
  matchId: string | null
  betId: string | null
  createdAt: string
}

/** GET WALLET: egyenleg, a mai claim állapota és az összesítők. */
export const getWalletSummary = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<WalletSummary> => {
    const user = await prisma.user.findUnique({ where: { id: me }, select: { balance: true } })
    if (!user) throw new WalletError('USER_NOT_FOUND')

    const [claimed, plus, minus] = await Promise.all([
      prisma.currencyTransaction.findFirst({ where: { userId: me, ref: `daily:${budapestDay()}` }, select: { id: true } }),
      prisma.currencyTransaction.aggregate({ where: { userId: me, amount: { gt: 0 } }, _sum: { amount: true } }),
      prisma.currencyTransaction.aggregate({ where: { userId: me, amount: { lt: 0 } }, _sum: { amount: true } }),
    ])
    return { balance: user.balance, claimedToday: claimed !== null, earned: plus._sum.amount ?? 0, spent: Math.abs(minus._sum.amount ?? 0) }
  })

/** GET LEDGER: a legutóbbi mozgások (a legfrissebb elöl). */
export const getLedger = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ limit: z.number().int().min(1).max(200) }))
  .handler(async ({ data, context: { me } }): Promise<{ entries: LedgerEntry[]; hasMore: boolean }> => {
    const rows = await prisma.currencyTransaction.findMany({
      where: { userId: me },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: data.limit + 1,
    })
    return {
      hasMore: rows.length > data.limit,
      entries: rows.slice(0, data.limit).map((r) => ({
        id: r.id,
        amount: r.amount,
        balanceAfter: r.balanceAfter,
        kind: r.kind,
        reason: r.reason,
        matchId: r.matchId,
        betId: r.betId,
        createdAt: r.createdAt.toISOString(),
      })),
    }
  })