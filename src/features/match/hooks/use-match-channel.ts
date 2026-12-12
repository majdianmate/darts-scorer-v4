import { useQueryClient } from '@tanstack/react-query'
import { topic } from '#/lib/realtime/topics'
import { useTopics } from '#/lib/realtime/use-topics'
import { applyChange, parseBroadcast } from '../lib/match-cache'
import type { MatchView } from '../lib/match-view'
import { matchKeys } from '../lib/query-keys'

/**
 * A meccs élő frissítése: a `match:<id>` csatorna jelzéseit közvetlenül a gyorsítótárba írja (lekérdezés nélkül).
 * A jelzés az adatbázisból jön, tehát csak szerver által megerősített állapot; az alkalmazás idempotens.
 * Kapcsolat-megszakadás után egyszer újratölti a meccset, mert közben kimaradhatott jelzés.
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
      if (old && change.kind === 'head' && change.head.version === old.version && change.head.status === old.status && Date.parse(change.head.updatedAt) > Date.parse(old.updatedAt)) {
        void qc.invalidateQueries({ queryKey: key })
      }
    },
    onResync: () => void qc.invalidateQueries({ queryKey: key }),
  })
}