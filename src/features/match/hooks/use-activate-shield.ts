import { useMutation, useQueryClient } from '@tanstack/react-query'
import { shopKeys } from '#/features/shop/lib/query-keys'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import { activateShield } from '../services/activate-shield.service'

/** ELO Shield bekapcsolása a saját játékosra (a szerver visszaigazolása után töltődik újra a meccs és a készlet). */
export function useActivateShield(matchId: string) {
  const qc = useQueryClient()
  return useMutation<void, MatchError, string>({
    mutationFn: async (playerId) => {
      try {
        await activateShield({ data: { matchId, playerId } })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: matchKeys.detail(matchId) })
      void qc.invalidateQueries({ queryKey: shopKeys.inventory })
    },
  })
}