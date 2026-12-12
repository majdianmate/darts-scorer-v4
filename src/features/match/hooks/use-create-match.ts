import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import type { CreateMatchInput } from '../schemas/create-match.schema'
import { createMatch } from '../services/create-match.service'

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
    onSuccess: () => qc.invalidateQueries({ queryKey: matchKeys.all }),
  })
}