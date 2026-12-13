import { useQuery } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import type { PlayerXp } from '../lib/match-xp'
import { matchKeys } from '../lib/query-keys'
import { getMatchXp } from '../services/get-match-xp.service'

/** A meccsért járó pass-XP játékosonként (`match_players.id` → passonként XP és a boost többlete). Üres = nem járt XP. */
export const useMatchXp = (matchId: string, enabled: boolean) =>
  useQuery<Record<string, PlayerXp[]>, MatchError>({
    queryKey: matchKeys.xp(matchId),
    queryFn: async () => {
      try {
        return await getMatchXp({ data: { matchId } })
      } catch (e) {
        throw MatchError.from(e)
      }
    },
    enabled,
    staleTime: 0,
  })