import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { addMemberToSquad } from '../services/add-member-to-squad.service'

export function useAddMemberToSquad() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, { squadId: string; memberId: string }>({
    mutationFn: async (vars) => {
      try {
        return await addMemberToSquad({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}