import type { LegEndEvent, ScopeKind, VisitEvent } from './events'

export interface Scope { kind: ScopeKind; id: string }
export interface VisitCtx {
  /** Hányadik köre ez a játékosnak / csapatnak az adott legben (0-tól). */
  visitInLeg: number
}
export interface LegCtx {
  /** Ő nyerte-e a leget. */
  won: boolean
}

/**
 * Minden statisztika őse. A `state` a nyers számlálók (ez kerül az adatbázisba), a `view()` a megjelenített érték.
 * Új statisztika = új alosztály + felvétel a `createStats()` listába.
 */
export abstract class Stat<S extends object, V> {
  abstract readonly key: string
  protected abstract state: S

  onVisit(_e: VisitEvent, _ctx: VisitCtx): void {}
  onLegEnd(_e: LegEndEvent, _ctx: LegCtx): void {}
  abstract view(): V

  toJSON(): S {
    return this.state
  }
  restore(data: unknown): void {
    if (data && typeof data === 'object' && !Array.isArray(data)) this.state = { ...this.state, ...(data as Partial<S>) }
  }
}

export type AnyStat = Stat<object, unknown>