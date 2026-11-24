import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ClubError } from '#/features/clubs/errors/club-error'
import { matchKeys } from '../lib/query-keys'
import { getMatch } from '../services/get-match.service'

/** Egy meccs. Amíg fut, 3 másodpercenként frissül (élő követés), mentés közben viszont szünetel. */
export function useMatch(matchId: string) {
  const qc = useQueryClient()
  return useQuery({
    queryKey: matchKeys.detail(matchId),
    queryFn: async () => {
      try {
        return await getMatch({ data: { matchId } })
      } catch (e) {
        throw ClubError.from(e)
      }
    },
    refetchInterval: (q) => (qc.isMutating() > 0 ? false : q.state.data?.status === 'ONGOING' ? 3000 : false),
    retry: (count, e) => !(ClubError.is(e) && e.code === 'NOT_FOUND') && count < 2,
  })
}