import { useQuery } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import { getClubMatches } from '../services/get-club-matches.service'

/** Egy klub meccsei; ha van élő meccs, 15 mp-enként frissül. */
export function useClubMatches(clubId: string) {
  return useQuery({
    queryKey: matchKeys.club(clubId),
    queryFn: async () => {
      try {
        return await getClubMatches({ data: { clubId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    refetchInterval: (query) => (query.state.data?.some((m) => m.status === 'ONGOING') ? 15_000 : false),
  })
}