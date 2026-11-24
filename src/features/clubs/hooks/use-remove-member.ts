import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { removeMember } from '../services/remove-member.service'

export function useRemoveMember() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, { memberId: string; clubId: string }>({
    mutationFn: async (vars) => {
      try {
        return await removeMember({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}