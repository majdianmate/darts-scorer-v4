import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { removeMemberFromSquad } from '../services/remove-member-from-squad.service'

export function useRemoveMemberFromSquad() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, { squadId: string; memberId: string }>({
    mutationFn: async (vars) => {
      try {
        return await removeMemberFromSquad({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}