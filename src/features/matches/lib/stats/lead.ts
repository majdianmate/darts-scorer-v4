import type { StatsObserver, VisitEvent } from './events'

interface LeadState {
  legId: string
  /** A leg kezdő pontja (az első kör előtti maradék). */
  start: number
  /** Csapatonkénti maradék az aktuális legben (amelyik még nem dobott, az `start`). */
  remaining: Record<string, number>
  /** Csapatonkénti legnagyobb előny a meccsen. */
  best: Record<string, number>
}

/**
 * Legnagyobb pontelőny: minden saját kör után a legközelebbi ellenfél maradéka mínusz a saját maradék (ugyanabban a legben).
 * A leget záró kört és az erőltetett köröket nem számolja.
 */
export class LeadTracker implements StatsObserver {
  private state: LeadState = { legId: '', start: 0, remaining: {}, best: {} }

  constructor(private readonly teamIds: string[]) {}

  onVisit(e: VisitEvent) {
    const s = this.state
    if (s.legId !== e.legId) {
      s.legId = e.legId
      s.start = e.remainingBefore
      s.remaining = {}
    }
    const own = e.checkout ? 0 : Math.max(0, e.remainingBefore - e.score)
    s.remaining[e.teamId] = own
    if (e.forced || e.checkout) return

    let rival = Infinity
    for (const id of this.teamIds) if (id !== e.teamId) rival = Math.min(rival, s.remaining[id] ?? s.start)
    if (Number.isFinite(rival)) s.best[e.teamId] = Math.max(s.best[e.teamId] ?? 0, rival - own)
  }

  largest(teamId: string): number {
    return this.state.best[teamId] ?? 0
  }

  toJSON(): LeadState {
    return this.state
  }

  restore(data: unknown) {
    if (data && typeof data === 'object' && !Array.isArray(data)) this.state = { ...this.state, ...(data as Partial<LeadState>) }
  }
}