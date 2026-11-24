import { useQuery } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { getClubs } from '../services/get-clubs.service'
import type { MyClub } from '../types/club.types'

/** A klubjaim listája. A realtime hook a clubKeys.all-t érvényteleníti. */
export function useClubs() {
  return useQuery<MyClub[], ClubError>({
    queryKey: clubKeys.list,
    queryFn: async () => {
      try {
        return await getClubs()
      } catch (e) {
        throw ClubError.from(e)
      }
    },
  })
}