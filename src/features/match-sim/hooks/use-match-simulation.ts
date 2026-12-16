import { useQuery } from '@tanstack/react-query'
import { getMatchSimulation } from '../services/get-simulation.service'
import type { MatchSimulation } from '../services/get-simulation.service'

/** A meccs szimulált lefutása (a `variant` az "új szimuláció" sorszáma). A szimuláció nem változik, ezért nem frissül magától. */
export const useMatchSimulation = (matchId: string, variant: number, enabled: boolean) =>
  useQuery<MatchSimulation, Error>({
    queryKey: ['match-simulation', matchId, variant],
    queryFn: () => getMatchSimulation({ data: { matchId, variant } }),
    enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
