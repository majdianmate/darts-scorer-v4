import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MatchError } from '../errors/match-error'
import { addTurn, applyHead } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'
import { submitVisit, type submitVisitSchema } from '../services/submit-visit.service'
import { betKeys } from '#/features/bets/lib/query-keys'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import type { z } from 'zod'

type Input = Omit<z.input<typeof submitVisitSchema>, 'matchId' | 'expectedVersion'>

/**
 * Egy kör beírása. NINCS optimista frissítés: a kör csak akkor jelenik meg, amikor a szerver visszaigazolta;
 * a visszaigazolás azonnal a gyorsítótárba kerül (a realtime jelzés ugyanezt idempotensen alkalmazza).
 * Szabálytalan körre `MatchError('INVALID_VISIT', <ok>)`; elavult állapotnál OUT_OF_SYNC és a meccs újratöltődik.
 */
export function useSubmitVisit(matchId: string) {
  const qc = useQueryClient()
  const key = matchKeys.detail(matchId)
  return useMutation<void, MatchError, Input>({
    mutationFn: async (input) => {
      const view = qc.getQueryData<MatchView>(key)
      if (!view) throw new MatchError('NOT_FOUND')
      let result
      try {
        result = await submitVisit({ data: { ...input, matchId, expectedVersion: view.version } })
      } catch (e) {
        throw MatchError.from(e)
      }
      if (!result.ok) throw new MatchError('INVALID_VISIT', result.problem)
      qc.setQueryData<MatchView>(key, (old) => (old ? addTurn(applyHead(old, result.head), result.turn) : old))
      // Meccs vége: az ELO-változás (játékosok eloBefore / eloAfter, user.elo) újratöltéssel érkezik
      // Kiszálló kártya: értesítés a beíró eszközön (egy telefonon játszva ez mutatja, ki mit kapott)
      if (result.ended) {
        void qc.invalidateQueries({ queryKey: key })
        // A listák, a dashboard és a klub ranglistája is változik
        void qc.invalidateQueries({ queryKey: matchKeys.lists })
        void qc.invalidateQueries({ queryKey: ['clubs', 'leaderboard'] })
        // A jutalom és a fogadások elszámolása is ebben a tranzakcióban történt
        void qc.invalidateQueries({ queryKey: walletKeys.all })
        void qc.invalidateQueries({ queryKey: betKeys.all })
      }
    },
    onError: (e) => {
      if (e.code === 'OUT_OF_SYNC') void qc.invalidateQueries({ queryKey: key })
    },
  })
}