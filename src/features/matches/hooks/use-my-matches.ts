import { useQuery } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import { getMyMatches } from '../services/get-my-matches.service'

/** A saját meccseim; ha van élő meccs, 15 mp-enként frissül. */
export function useMyMatches() {
  return useQuery({
    queryKey: matchKeys.list,
    queryFn: async () => {
      try {
        return await getMyMatches()
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    refetchInterval: (query) => (query.state.data?.some((m) => m.status === 'ONGOING') ? 15_000 : false),
  })
}