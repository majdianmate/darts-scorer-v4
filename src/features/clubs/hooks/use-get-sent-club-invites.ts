import { useQuery } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { getSentClubInvites } from '../services/get-sent-club-invites.service'
import type { SentInvite } from '../types/club.types'

/** Az általam küldött, függő meghívók. */
export function useGetSentClubInvites() {
  return useQuery<SentInvite[], ClubError>({
    queryKey: clubKeys.sent,
    queryFn: async () => {
      try {
        return await getSentClubInvites()
      } catch (e) {
        throw ClubError.from(e)
      }
    },
  })
}