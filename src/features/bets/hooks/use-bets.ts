import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BetError } from '../errors/bet-error'
import type { BetView } from '../lib/bet-view'
import { betKeys } from '../lib/query-keys'
import { getMyBets, getOpenBets } from '../services/get-bets.service'
import { getMatchBets } from '../services/match-bets.service'
import type { MatchBets } from '../services/match-bets.service'
import { topic } from '#/lib/realtime/topics'
import { useTopics } from '#/lib/realtime/use-topics'

const wrap = async <T,>(run: () => Promise<T>): Promise<T> => {
  try {
    return await run()
  } catch (e) {
    throw BetError.from(e)
  }
}

/** A nyitott fogadások, amikre csatlakozhatok. */
export const useOpenBets = () =>
  useQuery<BetView[], BetError>({ queryKey: betKeys.open, queryFn: () => wrap(() => getOpenBets()), staleTime: 15_000, refetchOnWindowFocus: true })

/** A saját fogadásaim (aktív + korábbi). */
export const useMyBets = () =>
  useQuery<BetView[], BetError>({ queryKey: betKeys.mine, queryFn: () => wrap(() => getMyBets()), staleTime: 15_000, refetchOnWindowFocus: true })

/**
 * Egy meccs fogadásai (a meccs oldalán). Élő: a `match:<id>` csatorna fogadás-jelzésére újratölt
 * (új fogadás, új tét, első dobás utáni zárás, elszámolás). A csatornát a meccs oldala már megnyitotta, ez ugyanazt használja.
 */
export function useMatchBets(matchId: string, enabled = true) {
  const qc = useQueryClient()
  const key = betKeys.match(matchId)
  useTopics(enabled ? [topic.match(matchId)] : [], {
    onMessage: ({ payload }) => {
      const table = typeof payload === 'object' && payload !== null && 'table' in payload ? String((payload).table) : null
      if (table === 'bets' || table === 'bet_entries') void qc.invalidateQueries({ queryKey: key })
    },
    onResync: () => void qc.invalidateQueries({ queryKey: key }),
  })
  return useQuery<MatchBets, BetError>({
    queryKey: key,
    queryFn: () => wrap(() => getMatchBets({ data: { matchId } })),
    enabled,
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  })
}