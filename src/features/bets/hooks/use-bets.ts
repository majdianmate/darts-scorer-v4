import { useQuery } from '@tanstack/react-query'
import { BetError } from '../errors/bet-error'
import type { BetView } from '../lib/bet-view'
import { betKeys } from '../lib/query-keys'
import { getMatchBets, getMyBets, getOpenBets } from '../services/get-bets.service'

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

/** Egy meccs fogadásai (a meccs oldalán). */
export const useMatchBets = (matchId: string, enabled = true) =>
  useQuery<{ bets: BetView[]; canOpen: boolean; participant: boolean }, BetError>({
    queryKey: betKeys.match(matchId),
    queryFn: () => wrap(() => getMatchBets({ data: { matchId } })),
    enabled,
    staleTime: 10_000,
    refetchOnWindowFocus: true,
  })