import type { LegEndEvent, StatsObserver, VisitEvent } from './events'
import type { Scope } from './stat'
import { createStats } from './stats'

/** Egy játékos vagy csapat megjelenített statisztikái. */
export interface StatsView {
  average: number
  legAverage: { leg: number; prev: number | null }
  firstNine: number
  highest: number
  buckets: { n60: number; n100: number; n120: number; n140: number; n180: number }
  checkout: { chances: number; hits: number; percent: number | null; best: number }
  doubles: { attempts: number; hits: number; percent: number | null }
  darts: { darts: number; visits: number }
  legs: { played: number; won: number; best: number | null }
  /** Legnagyobb pontelőny a meccsen (csak csapatnál van értéke, a motor tölti ki). */
  largestLead: number
}

/**
 * Egy játékos VAGY egy csapat statisztikái. Megfigyelő: minden eseményt megkap, de csak a rá vonatkozót dolgozza fel
 * (a játékosét a játékos, a csapatét a csapat készlete).
 * Az erőltetett (force) köröket kihagyja, mert azokat nem ellenőrizték.
 */
export class StatSet implements StatsObserver {
  private leg = { id: '', count: 0 }
  private readonly stats = createStats()

  constructor(readonly scope: Scope) {}

  private mine(e: VisitEvent) {
    return this.scope.kind === 'team' ? e.teamId === this.scope.id : e.playerId === this.scope.id
  }

  onVisit(e: VisitEvent) {
    if (!this.mine(e)) return
    if (this.leg.id !== e.legId) this.leg = { id: e.legId, count: 0 }
    const visitInLeg = this.leg.count++
    if (e.forced) return
    for (const s of this.stats) s.onVisit(e, { visitInLeg })
  }

  onLegEnd(e: LegEndEvent) {
    const won = this.scope.kind === 'team' ? e.winnerTeamId === this.scope.id : e.winnerPlayerId === this.scope.id
    for (const s of this.stats) s.onLegEnd(e, { won })
  }

  view(): StatsView {
    return { ...Object.fromEntries(this.stats.map((s) => [s.key, s.view()])), largestLead: 0 } as unknown as StatsView
  }

  toJSON() {
    return { leg: this.leg, stats: Object.fromEntries(this.stats.map((s) => [s.key, s.toJSON()])) }
  }

  restore(data: unknown) {
    if (!data || typeof data !== 'object') return
    const d = data as { leg?: { id: string; count: number }; stats?: Record<string, unknown> }
    if (d.leg) this.leg = d.leg
    for (const s of this.stats) if (d.stats && s.key in d.stats) s.restore(d.stats[s.key])
  }
}