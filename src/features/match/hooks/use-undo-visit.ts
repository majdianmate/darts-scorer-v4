import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { applyHead, removeTurn } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'
import { undoVisit } from '../services/undo-visit.service'

/** Az utolsó kör visszavonása; a szerver visszaigazolása kerül a gyorsítótárba (nincs optimista frissítés). */
export function useUndoVisit(matchId: string) {
  const qc = useQueryClient()
  const key = matchKeys.detail(matchId)
  return useMutation<void, MatchError>({
    mutationFn: async () => {
      const view = qc.getQueryData<MatchView>(key)
      if (!view) throw new MatchError('NOT_FOUND')
      try {
        const { head, removedTurnId, reopened } = await undoVisit({ data: { matchId, expectedVersion: view.version } })
        qc.setQueryData<MatchView>(key, (old) => (old ? removeTurn(applyHead(old, head), removedTurnId) : old))
        // Újranyitott meccs: a visszaadott ELO miatt újratöltünk
        if (reopened) {
          void qc.invalidateQueries({ queryKey: key })
          void qc.invalidateQueries({ queryKey: matchKeys.lists })
          void qc.invalidateQueries({ queryKey: ['clubs', 'leaderboard'] })
        }
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    onError: (e) => {
      if (e.code === 'OUT_OF_SYNC') void qc.invalidateQueries({ queryKey: key })
    },
  })
}