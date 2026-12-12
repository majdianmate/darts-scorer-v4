import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { WalletError } from '../errors/wallet-error'

/** CLAIM DAILY: a napi ingyen Wolfram (budapesti naponta egyszer). Az egyenleget az SQL-függvény változtatja. */
export const claimDaily = createServerFn({ method: 'POST' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<{ balance: number }> => {
    let rows: { balance: number | null }[]
    try {
      rows = await prisma.$queryRaw<{ balance: number | null }[]>`SELECT public.wallet_claim_daily(${me}::uuid) AS balance`
    } catch (e) {
      throw WalletError.fromDb(e)
    }
    const balance = rows[0]?.balance ?? null
    if (balance === null) throw new WalletError('ALREADY_CLAIMED')
    return { balance }
  })