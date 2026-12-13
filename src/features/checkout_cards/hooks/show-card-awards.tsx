import type { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { CardToast } from '../components/card-toast'
import type { StoredDart } from '../lib/checkout-cards'
import { cardKeys } from '../lib/query-keys'
import type { CardAward } from '../server/award-checkout-cards'

/**
 * A kör mentésének válaszából: értesítés a kapott kiszálló kártyákról (annak az eszköznek, ami a pontot beírta) és a gyűjtemény frissítése.
 * Egy telefonon játszva a beíró eszköz mutatja, hogy ki mit kapott. A `useSubmitVisit` hívja; a `darts` a beírt nyilak (ha voltak).
 */
export function showCardAwards(qc: QueryClient, awards: readonly CardAward[], darts?: { darts: StoredDart[] | null; dartsThrown: number | null }) {
  if (awards.length === 0) return
  for (const a of awards) toast.custom(() => <CardToast award={a} darts={darts} />, { duration: 6000 })
  void qc.invalidateQueries({ queryKey: cardKeys.all })
}