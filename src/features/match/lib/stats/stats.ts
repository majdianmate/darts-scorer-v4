import type { LegEndEvent, VisitEvent } from './events'
import { canCheckOutInVisit, finishAttempts } from './finish'
import { Stat, type AnyStat, type LegCtx, type VisitCtx } from './stat'

const three = (points: number, darts: number) => (darts ? (points / darts) * 3 : 0)

/**
 * Hány nyilat dobott a kör a kiszálló nyílra (double outnál duplára, master outnál triplára).
 * A felhasználó által megadott érték az elsődleges; ha nincs (régi meccs, straight out), a régi heurisztika marad.
 * Egy checkout legalább 1 nyíl (a záró nyíl akkor is, ha master outnál duplával zártak és 0 triplát jelöltek meg).
 */
function finishDarts(e: VisitEvent): number {
  const given = e.doubleDarts
  const n = given !== null && given !== undefined ? given : e.darts ? finishAttempts(e.darts, e.remainingBefore, e.outMode) : 0
  return e.checkout ? Math.max(n, 1) : n
}

/** True, ha a kört checkout-próbálkozásnak kell venni. */
function isChance(e: VisitEvent): boolean {
  const given = e.doubleDarts
  if (given !== null && given !== undefined) return e.checkout || given > 0
  return canCheckOutInVisit(e.remainingBefore, e.outMode) || e.checkout
}

/** 3 nyilas átlag (az egész meccsen). */
export class Average extends Stat<{ points: number; darts: number }, number> {
  readonly key = 'average'
  protected state = { points: 0, darts: 0 }
  override onVisit(e: VisitEvent) {
    this.state.points += e.score
    this.state.darts += e.dartsThrown
  }
  view() {
    return three(this.state.points, this.state.darts)
  }
}

/** Az aktuális leg átlaga, és az előző (befejezett) legé. */
export class LegAverage extends Stat<{ points: number; darts: number; prev: number | null }, { leg: number; prev: number | null }> {
  readonly key = 'legAverage'
  protected state = { points: 0, darts: 0, prev: null as number | null }
  override onVisit(e: VisitEvent) {
    this.state.points += e.score
    this.state.darts += e.dartsThrown
  }
  override onLegEnd() {
    if (this.state.darts > 0) this.state.prev = three(this.state.points, this.state.darts)
    this.state.points = 0
    this.state.darts = 0
  }
  view() {
    return { leg: three(this.state.points, this.state.darts), prev: this.state.prev }
  }
}

/** Az első 9 nyíl (legenként az első 3 kör) átlaga. */
export class FirstNine extends Stat<{ points: number; darts: number }, number> {
  readonly key = 'firstNine'
  protected state = { points: 0, darts: 0 }
  override onVisit(e: VisitEvent, ctx: VisitCtx) {
    if (ctx.visitInLeg >= 3) return
    this.state.points += e.score
    this.state.darts += e.dartsThrown
  }
  view() {
    return three(this.state.points, this.state.darts)
  }
}

export class HighestVisit extends Stat<{ max: number }, number> {
  readonly key = 'highest'
  protected state = { max: 0 }
  override onVisit(e: VisitEvent) {
    this.state.max = Math.max(this.state.max, e.score)
  }
  view() {
    return this.state.max
  }
}

interface BucketCounts { n60: number; n100: number; n120: number; n140: number; n180: number }

/** 60+, 100+, 120+, 140+ körök és a 180-ak száma. */
export class Buckets extends Stat<BucketCounts, BucketCounts> {
  readonly key = 'buckets'
  protected state: BucketCounts = { n60: 0, n100: 0, n120: 0, n140: 0, n180: 0 }
  override onVisit(e: VisitEvent) {
    if (e.score >= 60) this.state.n60++
    if (e.score >= 100) this.state.n100++
    if (e.score >= 120) this.state.n120++
    if (e.score >= 140) this.state.n140++
    if (e.score === 180) this.state.n180++
  }
  view() {
    return { ...this.state }
  }
}

/**
 * Checkout %: a kiszálló nyílra (duplára, master outnál triplára) dobott nyilak száma a próbálkozás, a találat a kiszálló kör.
 * Ha a felhasználó megadta (pl. 3 nyílból 2-t duplára), a próbálkozás annyival nő. Ahol nincs megadott adat
 * (régi meccsek, straight out), a régi számolás marad: körönként 1.
 */
export class Checkout extends Stat<{ chances: number; hits: number; best: number }, { chances: number; hits: number; percent: number | null; best: number }> {
  readonly key = 'checkout'
  protected state = { chances: 0, hits: 0, best: 0 }
  override onVisit(e: VisitEvent) {
    const given = e.doubleDarts
    if (given !== null && given !== undefined) this.state.chances += finishDarts(e)
    else if (isChance(e)) this.state.chances++
    if (e.checkout) {
      this.state.hits++
      this.state.best = Math.max(this.state.best, e.score)
    }
  }
  view() {
    const { chances, hits, best } = this.state
    return { chances, hits, best, percent: chances ? (hits / chances) * 100 : null }
  }
}

/**
 * Double %: nyíl-szintű. Próbálkozás = a kiszálló nyílra (duplára, master outnál triplára) dobott nyilak száma,
 * találat = a kiszálló kör. A felhasználó által megadott szám az elsődleges, nyilankénti módban a régi számolás a tartalék.
 */
export class Doubles extends Stat<{ attempts: number; hits: number }, { attempts: number; hits: number; percent: number | null }> {
  readonly key = 'doubles'
  protected state = { attempts: 0, hits: 0 }
  override onVisit(e: VisitEvent) {
    this.state.attempts += finishDarts(e)
    if (e.checkout) this.state.hits++
  }
  view() {
    const { attempts, hits } = this.state
    return { attempts, hits, percent: attempts ? (hits / attempts) * 100 : null }
  }
}

export class DartsCount extends Stat<{ darts: number; visits: number }, { darts: number; visits: number }> {
  readonly key = 'darts'
  protected state = { darts: 0, visits: 0 }
  override onVisit(e: VisitEvent) {
    this.state.darts += e.dartsThrown
    this.state.visits++
  }
  view() {
    return { ...this.state }
  }
}

/** Legek: lejátszott, megnyert, a legjobb leg (legkevesebb nyíl). */
export class LegsStat extends Stat<{ played: number; won: number; best: number | null; dartsInLeg: number }, { played: number; won: number; best: number | null }> {
  readonly key = 'legs'
  protected state = { played: 0, won: 0, best: null as number | null, dartsInLeg: 0 }
  override onVisit(e: VisitEvent) {
    this.state.dartsInLeg += e.dartsThrown
  }
  override onLegEnd(_e: LegEndEvent, ctx: LegCtx) {
    this.state.played++
    if (ctx.won) {
      this.state.won++
      this.state.best = this.state.best === null ? this.state.dartsInLeg : Math.min(this.state.best, this.state.dartsInLeg)
    }
    this.state.dartsInLeg = 0
  }
  view() {
    const { played, won, best } = this.state
    return { played, won, best }
  }
}

/** A statisztika-készlet tagjai. Új statisztikát ide kell felvenni. */
export const createStats = (): AnyStat[] => [
  new Average(),
  new LegAverage(),
  new FirstNine(),
  new HighestVisit(),
  new Buckets(),
  new Checkout(),
  new Doubles(),
  new DartsCount(),
  new LegsStat(),
]