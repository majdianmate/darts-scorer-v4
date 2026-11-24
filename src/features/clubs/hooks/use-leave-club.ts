import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { leaveClub } from '../services/leave-club.service'

/** variables = clubId. */
export function useLeaveClub() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, string>({
    mutationFn: async (clubId) => {
      try {
        return await leaveClub({ data: { clubId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}