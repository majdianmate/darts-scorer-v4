import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { removeGuest } from '../services/remove-guest.service'

/** variables = memberId. */
export function useRemoveGuest() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, string>({
    mutationFn: async (memberId) => {
      try {
        return await removeGuest({ data: { memberId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}