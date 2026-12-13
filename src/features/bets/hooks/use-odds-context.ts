import { useQuery } from '@tanstack/react-query'
import { BetError } from '../errors/bet-error'
import type { Metric, SubjectKind } from '../lib/claim'
import type { OddsContext } from '../lib/odds'
import { getOddsContext } from '../services/get-odds-context.service'

/** A szorzó-számítás adatai egy alanyhoz + metrikához (a határtól független, ezért gyorsítótárazott). */
export function useOddsContext(matchId: string, kind: SubjectKind, subjectId: string | null, metric: Metric) {
  return useQuery<OddsContext, BetError>({
    queryKey: ['bets', 'odds', matchId, kind, subjectId, metric],
    queryFn: async () => {
      try {
        return await getOddsContext({ data: { matchId, kind, subjectId: subjectId ?? undefined, metric } })
      } catch (e) {
        throw BetError.from(e)
      }
    },
    staleTime: 5 * 60_000,
  })
}