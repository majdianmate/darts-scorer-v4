import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { walletKeys } from '#/features/wallet/lib/query-keys'
import { SettleCeremony } from '../components/settle-ceremony'
import type { SettleEvent } from '../components/settle-ceremony'
import type { BetEntryStatusName, BetView } from '../lib/bet-view'

/**
 * Figyeli a fogadásokat: ha a saját tétem ACTIVE-ról WON / LOST / REFUNDED-re vált (élőben, a meccs csatornáján át frissülve),
 * lejátssza a lezárás-animációt. Az első betöltés nem számít (a már lezártak nem villognak), minden fogadás csak egyszer.
 * A visszaadott elemet a komponens renderelje.
 */
export function useSettleWatcher(bets: readonly BetView[] | undefined): ReactNode {
  const qc = useQueryClient()
  const prev = useRef<Map<string, BetEntryStatusName> | null>(null)
  const seen = useRef(new Set<string>())
  const [events, setEvents] = useState<SettleEvent[]>([])

  useEffect(() => {
    if (!bets) return
    const next = new Map(bets.flatMap((b) => (b.my ? [[b.id, b.my.status] as const] : [])))
    const before = prev.current
    prev.current = next
    if (!before) return
    const fresh = bets.flatMap((b): SettleEvent[] => {
      const my = b.my
      if (!my || my.status === 'ACTIVE' || before.get(b.id) !== 'ACTIVE' || seen.current.has(b.id)) return []
      seen.current.add(b.id)
      return [{ id: b.id, claim: b.claim, status: my.status, stake: my.stake, payout: my.status === 'REFUNDED' ? my.stake : (my.payout ?? 0) }]
    })
    if (fresh.length === 0) return
    setEvents((e) => [...e, ...fresh])
    void qc.invalidateQueries({ queryKey: walletKeys.all })
  }, [bets, qc])

  return events.length > 0 ? <SettleCeremony events={events} onDone={() => setEvents([])} /> : null
}
