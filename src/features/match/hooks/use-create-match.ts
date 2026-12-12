import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import type { CreateMatchInput } from '../schemas/create-match.schema'
import { createMatch } from '../services/create-match.service'
import { shopKeys } from '#/features/shop/lib/query-keys'

/** Új meccs létrehozása. A hiba mindig `MatchError` (kóddal és olvasható üzenettel). */
export function useCreateMatch() {
  const qc = useQueryClient()
  return useMutation<{ id: string }, MatchError, CreateMatchInput>({
    mutationFn: async (input) => {
      try {
        return await createMatch({ data: input })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: shopKeys.inventory }) // az ELO Shield elfogyhatott
      return qc.invalidateQueries({ queryKey: matchKeys.all })
    },
  })
}