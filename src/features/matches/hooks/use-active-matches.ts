import { useQuery } from '@tanstack/react-query'
import { getActiveMatches } from '../services/get-active-matches.service'

/** A user élő meccsei; 15 másodpercenként és fókuszra frissül. */
export const useActiveMatches = () =>
  useQuery({
    queryKey: ['matches', 'active'],
    queryFn: () => getActiveMatches(),
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
    staleTime: 5_000,
  })