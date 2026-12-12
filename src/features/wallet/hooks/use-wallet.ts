import { useQuery } from '@tanstack/react-query'
import { WalletError } from '../errors/wallet-error'
import { walletKeys } from '../lib/query-keys'
import { getLedger, getWalletSummary, type LedgerEntry, type WalletSummary } from '../services/get-wallet.service'

/** Az egyenleg és a mai claim állapota. A fogadás / meccs hookok `walletKeys.all`-t érvénytelenítik. */
export const useWallet = () =>
  useQuery<WalletSummary, WalletError>({
    queryKey: walletKeys.summary,
    queryFn: async () => {
      try {
        return await getWalletSummary()
      } catch (e) {
        throw WalletError.from(e)
      }
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  })

/** A főkönyv (a legfrissebb `limit` mozgás). */
export const useLedger = (limit: number) =>
  useQuery<{ entries: LedgerEntry[]; hasMore: boolean }, WalletError>({
    queryKey: walletKeys.ledger(limit),
    queryFn: async () => {
      try {
        return await getLedger({ data: { limit } })
      } catch (e) {
        throw WalletError.from(e)
      }
    },
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  })