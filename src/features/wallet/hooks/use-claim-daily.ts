import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { WalletError } from '../errors/wallet-error'
import { walletKeys } from '../lib/query-keys'
import { claimDaily } from '../services/claim-daily.service'

/** A napi jutalom felvétele. */
export function useClaimDaily() {
  const qc = useQueryClient()
  return useMutation<{ balance: number }, WalletError>({
    mutationFn: async () => {
      try {
        return await claimDaily()
      } catch (e) {
        throw WalletError.from(e)
      }
    },
    onSuccess: () => toast.success('+10 Wolfram — see you tomorrow!'),
    onError: (e) => toast.error(e.message),
    // Hibánál (pl. már felvette egy másik eszközön) is frissítünk, hogy a gomb állapota helyes legyen
    onSettled: () => void qc.invalidateQueries({ queryKey: walletKeys.all }),
  })
}