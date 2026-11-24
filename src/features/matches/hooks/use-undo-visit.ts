import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { applyUndo } from '../lib/optimistic-visit'
import { matchKeys } from '../lib/query-keys'
import type { UndoVisitInput } from '../schemas/visit.schemas'
import { undoVisit } from '../services/undo-visit.service'
import type { MatchDetail } from '../types/match.types'

export function useUndoVisit() {
  const qc = useQueryClient()
  return useMutation({
    mutationKey: ['undo-visit'],
    mutationFn: async (input: UndoVisitInput) => {
      try {
        return await undoVisit({ data: input })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    // Azonnali visszavonás, ahol a kliens biztosan meg tudja jósolni az eredményt.
    onMutate: async (input) => {
      const key = matchKeys.detail(input.matchId)
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<MatchDetail>(key)
      const next = prev ? applyUndo(prev) : null
      if (next) qc.setQueryData(key, next)
      return { prev }
    },
    onError: (_e, input, ctx) => {
      if (ctx?.prev) qc.setQueryData(matchKeys.detail(input.matchId), ctx.prev)
    },
    onSettled: (_r, _e, input) => {
      qc.invalidateQueries({ queryKey: matchKeys.detail(input.matchId) })
      qc.invalidateQueries({ queryKey: matchKeys.all })
    },
  })
}