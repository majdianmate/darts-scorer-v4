import { useQuery } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { getIncomingClubInvites } from '../services/get-incoming-club-invites.service'
import type { IncomingInvite } from '../types/club.types'

/** A nekem küldött meghívók (a hero számlálója és az Invites panel). A realtime mellett 30 mp-es biztonsági frissítéssel. */
export function useGetIncomingClubInvites() {
  return useQuery<IncomingInvite[], ClubError>({
    queryKey: clubKeys.incoming,
    queryFn: async () => {
      try {
        return await getIncomingClubInvites()
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    refetchInterval: 30_000,
  })
}