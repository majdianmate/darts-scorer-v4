import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { withdrawClubInvite } from '../services/withdraw-club-invite.service'

/** variables = memberId (a meghívó azonosítója). */
export function useWithdrawClubInvite() {
  const queryClient = useQueryClient()
  return useMutation<unknown, ClubError, string>({
    mutationFn: async (memberId) => {
      try {
        return await withdrawClubInvite({ data: { memberId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}