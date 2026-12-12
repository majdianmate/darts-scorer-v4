import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { applyHead } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'
import { setStarter } from '../services/set-starter.service'

/** A kezdő csapat kiválasztása (bull-off kezdőnél). */
export function useSetStarter(matchId: string) {
  const qc = useQueryClient()
  const key = matchKeys.detail(matchId)
  return useMutation<void, MatchError, string>({
    mutationFn: async (teamId) => {
      try {
        const head = await setStarter({ data: { matchId, teamId } })
        qc.setQueryData<MatchView>(key, (old) => (old ? applyHead(old, head) : old))
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onError: () => void qc.invalidateQueries({ queryKey: key }),
  })
}