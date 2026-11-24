import type { LegEndEvent, MatchEndEvent, StatsObserver, VisitEvent } from './events'
import { StatSet, type StatsView } from './stat-set'

export interface Roster {
  teams: { id: string; players: { id: string }[] }[]
}

export interface MatchStatsView {
  teams: Record<string, StatsView>
  players: Record<string, StatsView>
}

interface Snapshot {
  v: 1
  teams: Record<string, unknown>
  players: Record<string, unknown>
}

/**
 * A meccs statisztika-motorja. Minden mentett kör után megkapja az eseményt, és értesíti a megfigyelőit:
 * a játékosok és csapatok statisztika-készleteit, később pl. az ELO számítót (`subscribe`).
 */
export class MatchStatsEngine {
  private readonly observers: StatsObserver[] = []
  private readonly sets: StatSet[] = []

  constructor(roster: Roster) {
    for (const t of roster.teams) {
      this.add(new StatSet({ kind: 'team', id: t.id }))
      for (const p of t.players) this.add(new StatSet({ kind: 'player', id: p.id }))
    }
  }

  private add(set: StatSet) {
    this.sets.push(set)
    this.subscribe(set)
  }

  subscribe(o: StatsObserver): () => void {
    this.observers.push(o)
    return () => {
      const i = this.observers.indexOf(o)
      if (i >= 0) this.observers.splice(i, 1)
    }
  }

  visit(e: VisitEvent) {
    for (const o of this.observers) o.onVisit?.(e)
  }
  legEnd(e: LegEndEvent) {
    for (const o of this.observers) o.onLegEnd?.(e)
  }
  matchEnd(e: MatchEndEvent) {
    for (const o of this.observers) o.onMatchEnd?.(e)
  }

  view(): MatchStatsView {
    const out: MatchStatsView = { teams: {}, players: {} }
    for (const s of this.sets) (s.scope.kind === 'team' ? out.teams : out.players)[s.scope.id] = s.view()
    return out
  }

  snapshot(): Snapshot {
    const out: Snapshot = { v: 1, teams: {}, players: {} }
    for (const s of this.sets) (s.scope.kind === 'team' ? out.teams : out.players)[s.scope.id] = s.toJSON()
    return out
  }

  static restore(roster: Roster, snapshot: unknown): MatchStatsEngine {
    const engine = new MatchStatsEngine(roster)
    if (snapshot && typeof snapshot === 'object') {
      const snap = snapshot as Partial<Snapshot>
      for (const s of engine.sets) s.restore((s.scope.kind === 'team' ? snap.teams : snap.players)?.[s.scope.id])
    }
    return engine
  }
}

/** A meccs eltárolt statisztikájából a megjelenített nézet. */
export const matchStatsView = (m: Roster & { stats: unknown }): MatchStatsView => MatchStatsEngine.restore(m, m.stats).view()