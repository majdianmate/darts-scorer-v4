import { useQuery } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { clubKeys } from '../lib/query-keys'
import { getClub } from '../services/get-club.service'
import type { MyClub } from '../types/club.types'

/** Egy klub adatai a klubházhoz. A realtime hook a clubKeys.all-t érvényteleníti. */
export function useClub(clubId: string) {
  return useQuery<MyClub, ClubError>({
    queryKey: clubKeys.detail(clubId),
    queryFn: async () => {
      try {
        return await getClub({ data: { clubId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
  })
}