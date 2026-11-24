import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { rejectClubInvite } from '../services/reject-club-invite.service'

/** variables = memberId (a meghívó azonosítója). */
export function useRejectClubInvite() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, string>({
    mutationFn: async (memberId) => {
      try {
        return await rejectClubInvite({ data: { memberId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}