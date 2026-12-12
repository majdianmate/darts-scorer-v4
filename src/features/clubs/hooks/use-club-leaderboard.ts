import { useQuery } from '@tanstack/react-query'
import { ClubError } from '../errors/club-error'
import { getClubLeaderboard, type LeaderRow } from '../services/get-club-leaderboard.service'

/** A klub ELO-ranglistája; null klubnál nem kérdez. A befejezett meccsek után a meccs-hook érvényteleníti. */
export const useClubLeaderboard = (clubId: string | null) =>
  useQuery<LeaderRow[], ClubError>({
    queryKey: ['clubs', 'leaderboard', clubId],
    queryFn: async () => {
      try {
        return await getClubLeaderboard({ data: { clubId: clubId as string } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    enabled: !!clubId,
    staleTime: 30_000,
  })