import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { applyHead } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'
import { setTurn } from '../services/set-turn.service'

interface Input {
  teamId: string
  /** Nélküle a csapat soron lévő játékosa dob. */
  playerId?: string
}

/** Hibajavítás: a kiválasztott csapat / játékos dob most (a szerver visszaigazolása után frissül a kép, nincs optimista frissítés). */
export function useSetTurn(matchId: string) {
  const qc = useQueryClient()
  const key = matchKeys.detail(matchId)
  return useMutation<void, MatchError, Input>({
    mutationFn: async ({ teamId, playerId }) => {
      try {
        const head = await setTurn({ data: { matchId, teamId, playerId } })
        qc.setQueryData<MatchView>(key, (old) => (old ? applyHead(old, head) : old))
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onError: () => void qc.invalidateQueries({ queryKey: key }),
  })
}