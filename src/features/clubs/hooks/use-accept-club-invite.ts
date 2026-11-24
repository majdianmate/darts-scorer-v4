import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { acceptClubInvite } from '../services/accept-club-invite.service'

/** variables = memberId (a meghívó azonosítója). Visszaadja a klub id-t. */
export function useAcceptClubInvite() {
  const queryClient = useQueryClient()
  return useMutation<{ clubId: string }, ClubError, string>({
    mutationFn: async (memberId) => {
      try {
        return await acceptClubInvite({ data: { memberId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clubKeys.all }),
  })
}