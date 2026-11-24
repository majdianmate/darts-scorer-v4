import { useQuery } from '@tanstack/react-query'
import { getClubLeaderboard } from '../services/get-club-leaderboard.service'

/** A klub ELO-ranglistája; null klubnál nem kérdez. */
export const useClubLeaderboard = (clubId: string | null) =>
  useQuery({
    queryKey: ['clubs', 'leaderboard', clubId],
    queryFn: () => getClubLeaderboard({ data: { clubId: clubId as string } }),
    enabled: !!clubId,
    staleTime: 30_000,
  })