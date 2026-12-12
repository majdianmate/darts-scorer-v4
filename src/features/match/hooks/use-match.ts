import { useQuery } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import type { MatchView } from '../lib/match-view'
import { getMatch } from '../services/get-match.service'

/**
 * A meccs oldalának adatai. A realtime (`useMatchChannel`) tartja frissen, ezért nincs kérdezgetés;
 * a hiba mindig `MatchError`.
 */
export function useMatch(matchId: string) {
  return useQuery<MatchView, MatchError>({
    queryKey: matchKeys.detail(matchId),
    queryFn: async () => {
      try {
        return await getMatch({ data: { matchId } })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    staleTime: 60_000,
    retry: (count, error) => error.code !== 'NOT_FOUND' && error.code !== 'FORBIDDEN' && count < 2,
  })
}