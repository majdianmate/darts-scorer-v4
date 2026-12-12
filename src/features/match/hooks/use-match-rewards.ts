import { useQuery } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import { getMatchRewards } from '../services/get-match-rewards.service'

/** A meccsért kifizetett Wolfram játékosonként (`match_players.id` → összeg). Üres = nem fizetett (nem rangsorolt meccs). */
export const useMatchRewards = (matchId: string, enabled: boolean) =>
  useQuery<Record<string, number>, MatchError>({
    queryKey: matchKeys.rewards(matchId),
    queryFn: async () => {
      try {
        return await getMatchRewards({ data: { matchId } })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    enabled,
    staleTime: 0,
  })