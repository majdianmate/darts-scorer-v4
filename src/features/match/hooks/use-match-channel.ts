import { useQueryClient } from '@tanstack/react-query'
import { topic } from '#/lib/realtime/topics'
import { useTopics } from '#/lib/realtime/use-topics'
import { betKeys } from '#/features/bets/lib/query-keys'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { applyChange, parseBroadcast } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'

/**
 * A meccs élő frissítése: a `match:<id>` csatorna jelzéseit közvetlenül a gyorsítótárba írja (lekérdezés nélkül).
 * A jelzés az adatbázisból jön, tehát csak szerver által megerősített állapot; az alkalmazás idempotens.
 * Kapcsolat-megszakadás után egyszer újratölti a meccset, mert közben kimaradhatott jelzés.
 * A meccs vége (ONGOING → ENDED) a jutalmat és a fogadások elszámolását is jelenti: a pénztárca és a fogadások újratöltődnek.
 */
export function useMatchChannel(matchId: string) {
  const qc = useQueryClient()
  const key = matchKeys.detail(matchId)

  useTopics([topic.match(matchId)], {
    onMessage: ({ payload }) => {
      const change = parseBroadcast(payload)
      if (!change) return
      const old = qc.getQueryData<MatchView>(key)
      qc.setQueryData<MatchView>(key, (v) => (v ? applyChange(v, change) : v))
      // Kör nélküli változás (beállítások, csapatok kinézete, kezdő csapat): ezek nem férnek a jelzésbe, ezért újratöltünk
      if (old && change.kind === 'head' && old.status !== change.head.status && (old.status === 'ENDED' || change.head.status === 'ENDED')) {
        void qc.invalidateQueries({ queryKey: key })
      }
      // Meccs vége: ugyanebben a tranzakcióban fizetődik a jutalom és számolódnak el a fogadások
      if (old?.status === 'ONGOING' && change.kind === 'head' && change.head.status === 'ENDED') {
        void qc.invalidateQueries({ queryKey: key })
        void qc.invalidateQueries({ queryKey: walletKeys.all })
        void qc.invalidateQueries({ queryKey: betKeys.all })
      }
    },
    onResync: () => void qc.invalidateQueries({ queryKey: key }),
  })
}