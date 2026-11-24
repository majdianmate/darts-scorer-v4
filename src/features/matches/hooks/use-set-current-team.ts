import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import type { SetCurrentTeamInput } from '../schemas/match-update.schemas'
import { setCurrentTeam } from '../services/set-current-team.service'
import type { MatchDetail } from '../types/match.types'

export function useSetCurrentTeam() {
  const queryClient = useQueryClient()
  return useMutation<{ id: string }, ClubError, SetCurrentTeamInput, { prev: MatchDetail | undefined }>({
    mutationFn: async (input) => {
      try {
        return await setCurrentTeam({ data: input })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onMutate: async (input) => {
      const key = matchKeys.detail(input.matchId)
      await queryClient.cancelQueries({ queryKey: key })
      const prev = queryClient.getQueryData<MatchDetail>(key)
      queryClient.setQueryData<MatchDetail>(key, (old) => (old ? { ...old, currentTeamId: input.teamId } : old))
      return { prev }
    },
    onError: (_e, input, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(matchKeys.detail(input.matchId), ctx.prev)
    },
    onSettled: (_d, _e, input) => queryClient.invalidateQueries({ queryKey: matchKeys.detail(input.matchId) }),
  })
}