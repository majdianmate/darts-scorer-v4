import { useQuery } from '@tanstack/react-query'
import { getUserElos } from '../services/get-user-elos.service'

/** A megadott userek ELO-ja ({ [userId]: elo }); üres listánál nem kérdez. */
export function useUserElos(ids: string[]) {
  const key = [...ids].sort()
  return useQuery({
    queryKey: ['matches', 'elos', key],
    queryFn: () => getUserElos({ data: { ids: key } }),
    enabled: key.length > 0,
    staleTime: 60_000,
  })
}