import { newSoloLeg, soloLeg } from './leg'
import type { SoloLeg } from './leg'
import type { PlayerParams } from './params'
import type { Rand } from './rng'

export interface MatchSetup {
  /** Hány leget kell nyerni (first to N). */
  legsToWin: number
  startingScore: number
  /** Ki dob először az első legben ('random': minden forgatókönyvben sorsolva); a további legeket felváltva kezdik. */
  first: 'A' | 'B' | 'random'
}

/** A forgatókönyvek eredményei: minden meccsről a statisztikái, játékosonként (2 * meccs + játékos az index; A = 0, B = 1). */
export interface ScenarioStore {
  count: number
  legsToWin: number
  legs: Uint8Array
  points: Int32Array
  darts: Int32Array
  maxVisit: Int16Array
  /** Hány kör indult kiszállható maradékról (a checkout % lehetőségei). */
  chances: Uint16Array
  checkoutCount: Uint8Array
  /** A kiszállók értékei: (2 * meccs + játékos) * legsToWin + k. */
  checkouts: Int16Array
  maxCheckout: Int16Array
}

export function createStore(count: number, legsToWin: number): ScenarioStore {
  return {
    count,
    legsToWin,
    legs: new Uint8Array(2 * count),
    points: new Int32Array(2 * count),
    darts: new Int32Array(2 * count),
    maxVisit: new Int16Array(2 * count),
    chances: new Uint16Array(2 * count),
    checkoutCount: new Uint8Array(2 * count),
    checkouts: new Int16Array(2 * count * legsToWin),
    maxCheckout: new Int16Array(2 * count),
  }
}

export interface SimCounters {
  /** Hány próbálkozás kellett a legek győztesének egyeztetéséhez (összesen). */
  attempts: number
  /** Hányszor adtuk fel az egyeztetést (a leg a természetes győztesé lett). */
  fallbacks: number
  legs: number
  /** Hány szimulált leg érte el a hosszkorlátot. */
  capped: number
}

export const newCounters = (): SimCounters => ({ attempts: 0, fallbacks: 0, legs: 0, capped: 0 })

/** Ennyiszer próbáljuk újra egy leg szimulációját, mire feladjuk az egyeztetést a kisorsolt győztessel. */
const MAX_TRIES = 400

export type Scratch = [SoloLeg, SoloLeg]
export const newScratch = (): Scratch => [newSoloLeg(), newSoloLeg()]

export function add(store: ScenarioStore, i: number, p: number, leg: SoloLeg, visits: number, won: boolean): void {
  const at = 2 * i + p
  let points = 0
  let darts = 0
  let chances = 0
  let top = store.maxVisit[at] ?? 0
  for (let k = 0; k < visits; k++) {
    const score = leg.scores[k] ?? 0
    points += score
    darts += leg.darts[k] ?? 0
    chances += leg.chance[k] ?? 0
    if (score > top) top = score
  }
  store.points[at] = (store.points[at] ?? 0) + points
  store.darts[at] = (store.darts[at] ?? 0) + darts
  store.chances[at] = (store.chances[at] ?? 0) + chances
  store.maxVisit[at] = top
  if (won) {
    const k = store.checkoutCount[at] ?? 0
    store.checkouts[at * store.legsToWin + k] = leg.finishValue
    store.checkoutCount[at] = k + 1
    if (leg.finishValue > (store.maxCheckout[at] ?? 0)) store.maxCheckout[at] = leg.finishValue
  }
}

/**
 * Egy teljes meccs szimulációja legről legre. A leg győztesét előre sorsoljuk a leg-nyerési esélyből (`q`: az A játékosé), majd a leget
 * kör szinten addig generáljuk, amíg a természetes győztes egyezik a kisorsolttal (a másik eredményeket eldobjuk). Így a meccs kimenete
 * pontosan a Win modell esélyét követi, a részletek (pontok, kiszállók) pedig a játékosok valódi dobásaiból jönnek, és minden statisztika
 * ugyanabból a körsorozatból adódik.
 *
 * A leg a kör szintű versenyből dől el: aki kevesebb körből szán ki, nyer; azonos körszámnál az, aki előbb dob. A vesztes köreinek
 * száma ezért a nyertesé (ha a nyertes kezdett, eggyel kevesebb).
 */
export function playMatch(store: ScenarioStore, i: number, setup: MatchSetup, pa: PlayerParams, pb: PlayerParams, q: number, rand: Rand, scratch: Scratch, counters: SimCounters): void {
  const n = setup.legsToWin
  let starter = setup.first === 'A' ? 0 : setup.first === 'B' ? 1 : rand() < 0.5 ? 0 : 1
  const wins: [number, number] = [0, 0]
  while (wins[0] < n && wins[1] < n) {
    const target = rand() < q ? 0 : 1
    let winner = target
    let tries = 0
    for (;;) {
      soloLeg(pa, setup.startingScore, rand, scratch[0])
      soloLeg(pb, setup.startingScore, rand, scratch[1])
      if (scratch[0].capped) counters.capped += 1
      if (scratch[1].capped) counters.capped += 1
      winner = scratch[0].visits < scratch[1].visits || (scratch[0].visits === scratch[1].visits && starter === 0) ? 0 : 1
      tries += 1
      if (winner === target) break
      if (tries >= MAX_TRIES) {
        counters.fallbacks += 1
        break
      }
    }
    counters.attempts += tries
    counters.legs += 1
    const loser = 1 - winner
    const w = winner === 0 ? scratch[0] : scratch[1]
    const l = winner === 0 ? scratch[1] : scratch[0]
    const winnerVisits = w.visits
    const loserVisits = Math.max(0, winnerVisits - (starter === winner ? 1 : 0))
    add(store, i, winner, w, winnerVisits, true)
    add(store, i, loser, l, loserVisits, false)
    wins[winner] += 1
    starter = 1 - starter
  }
  store.legs[2 * i] = wins[0]
  store.legs[2 * i + 1] = wins[1]
}
