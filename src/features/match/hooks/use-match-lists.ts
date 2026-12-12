import { useQuery } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { matchKeys } from '../lib/query-keys'
import type { MatchListItem } from '../lib/match-list'
import { getActiveMatches } from '../services/get-active-matches.service'
import { getClubMatches } from '../services/get-club-matches.service'
import { getMyMatches } from '../services/get-my-matches.service'

/** Ha van élő meccs a listában, 15 másodpercenként frissül (az állás a meccs állapotából jön). */
const pollWhileLive = (query: { state: { data: MatchListItem[] | undefined } }) => (query.state.data?.some((m) => m.status === 'ONGOING') ? 15_000 : false)

const wrap = async <T,>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn()
  } catch (e) {
    throw MatchError.from(e)
  }
}

/** A saját meccseim (amit létrehoztam, vagy amiben játszom). */
export const useMyMatches = () =>
  useQuery<MatchListItem[], MatchError>({ queryKey: matchKeys.mine, queryFn: () => wrap(() => getMyMatches()), refetchInterval: pollWhileLive })

/** Egy klub meccsei. */
export const useClubMatches = (clubId: string) =>
  useQuery<MatchListItem[], MatchError>({ queryKey: matchKeys.club(clubId), queryFn: () => wrap(() => getClubMatches({ data: { clubId } })), refetchInterval: pollWhileLive })

/** A user élő meccsei: sidebar és dashboard; 15 másodpercenként és fókuszra frissül. */
export const useActiveMatches = () =>
  useQuery<MatchListItem[], MatchError>({
    queryKey: matchKeys.active,
    queryFn: () => wrap(() => getActiveMatches()),
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
    staleTime: 5_000,
  })