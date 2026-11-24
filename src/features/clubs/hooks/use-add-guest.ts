import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { addGuest } from '../services/add-guest.service'

export function useAddGuest() {
  const queryClient = useQueryClient()
  return useMutation<{ memberId: string; joinCode: string }, ClubError, { clubId: string; name: string }>({
    mutationFn: async (vars) => {
      try {
        return await addGuest({ data: vars })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}