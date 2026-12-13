import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { CardError } from '../errors/card-error'
import { cardKeys } from '../lib/query-keys'
import { convertCards } from '../services/convert-cards.service'
import type { ConvertResult } from '../server/convert-cards'

/** Felesleges példányok váltása Wolframra (egy kártya vagy az összes). Nincs optimista frissítés: a szerver válaszára frissül. */
export function useConvertCards() {
  const qc = useQueryClient()
  return useMutation<ConvertResult, CardError, { value?: number }>({
    mutationFn: async (input) => {
      try {
        return await convertCards({ data: input })
      } catch (e) {
        throw CardError.from(e)
      }
    },
    onSuccess: (r) => {
      toast.success(`Converted ${r.copies} spare ${r.copies === 1 ? 'card' : 'cards'}`, { description: `+${r.wolfram} Wolfram` })
      void qc.invalidateQueries({ queryKey: cardKeys.all })
      void qc.invalidateQueries({ queryKey: walletKeys.all })
    },
    onError: (e) => toast.error(e.message),
  })
}