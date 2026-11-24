import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { applyVisit } from '../lib/optimistic-visit'
import { matchKeys } from '../lib/query-keys'
import type { SubmitVisitInput } from '../schemas/visit.schemas'
import { submitVisit } from '../services/submit-visit.service'
import type { MatchDetail } from '../types/match.types'

export const SUBMIT_VISIT_KEY = ['submit-visit'] as const

export function useSubmitVisit() {
  const qc = useQueryClient()
  return useMutation({
    mutationKey: SUBMIT_VISIT_KEY,
    mutationFn: async (input: SubmitVisitInput) => {
      try {
        return await submitVisit({ data: input })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    // Azonnali megjelenítés: a kliens maga számolja ki az új állást, a szerver válasza csak megerősíti.
    onMutate: async (input) => {
      const key = matchKeys.detail(input.matchId)
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<MatchDetail>(key)
      const next = prev ? applyVisit(prev, input) : null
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