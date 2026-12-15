import { quantile } from '../curve'
import type { Curve } from '../curve'
import { add, createStore, newCounters } from './match'
import type { MatchSetup, ScenarioStore, SimCounters } from './match'
import { drawParams } from './params'
import type { PlayerBase, PlayerParams } from './params'
import { makeRand } from './rng'
import type { Rand } from './rng'
import type { SimResult } from './run'
import { newTeamLeg, teamLeg } from './team-leg'
import type { TeamLeg } from './team-leg'

const MAX_TRIES = 400

/**
 * Csapatos (azonos létszámú, pl. 2v2) meccs szimulációja: a csapat kimenetele ugyanúgy a leg-esélyhez (`q`) van igazítva, mint az egyéni
 * meccsnél, a körök dobói pedig a csapaton belül váltják egymást. Eredmény:
 *  - `side`: a két csapat összesítése (győzelem, legek, a csapat legnagyobb köre / kiszállója, összes nyíl): ebből a csapat- és meccs-piacok;
 *  - `players`: játékosonként egy tár (a játékos az A hely, 2 * meccs indexen), a csapat legeivel: ebből a játékos-piacok.
 *    Sorrend: az A csapat játékosai, majd a B csapaté.
 */
export interface TeamSimResult {
  side: SimResult
  players: SimResult[]
}

export interface TeamSimInput {
  setup: MatchSetup
  a: readonly PlayerBase[]
  b: readonly PlayerBase[]
  legCurve: Curve
  draws: number
  perDraw: number
  seed: number
}

type Pair = [TeamLeg, TeamLeg]

/** A játékos tárába írja a leg körein azokat, amiket ő dobott (a leg győztes csapatának záró körét a dobó kiszállójaként). */
function addPlayerVisits(stores: ScenarioStore[], base: number, i: number, leg: TeamLeg, visits: number, won: boolean): void {
  const size = stores.length / 2
  const at = 2 * i
  for (let k = 0; k < visits; k++) {
    const slot = base * size + (leg.who[k] ?? 0)
    const s = stores[slot]
    const score = leg.scores[k] ?? 0
    s.points[at] = (s.points[at] ?? 0) + score
    s.darts[at] = (s.darts[at] ?? 0) + (leg.darts[k] ?? 0)
    s.chances[at] = (s.chances[at] ?? 0) + (leg.chance[k] ?? 0)
    if (score > (s.maxVisit[at] ?? 0)) s.maxVisit[at] = score
  }
  if (won) {
    const finisher = stores[base * size + (leg.who[visits - 1] ?? 0)]
    const c = finisher.checkoutCount[at] ?? 0
    finisher.checkouts[at * finisher.legsToWin + c] = leg.finishValue
    finisher.checkoutCount[at] = c + 1
    if (leg.finishValue > (finisher.maxCheckout[at] ?? 0)) finisher.maxCheckout[at] = leg.finishValue
  }
}

function playTeamMatch(side: ScenarioStore, players: ScenarioStore[], i: number, setup: MatchSetup, pa: readonly PlayerParams[], pb: readonly PlayerParams[], q: number, rand: Rand, scratch: Pair, counters: SimCounters): void {
  const n = setup.legsToWin
  const size = pa.length
  let starter = setup.first === 'A' ? 0 : setup.first === 'B' ? 1 : rand() < 0.5 ? 0 : 1
  const wins: [number, number] = [0, 0]
  let legNo = 0
  while (wins[0] < n && wins[1] < n) {
    const target = rand() < q ? 0 : 1
    // A kezdő játékos legenként forog a csapaton belül
    const offset = legNo % size
    let winner = target
    let tries = 0
    for (;;) {
      teamLeg(pa, offset, setup.startingScore, rand, scratch[0])
      teamLeg(pb, offset, setup.startingScore, rand, scratch[1])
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
    const loserVisits = Math.max(0, w.visits - (starter === winner ? 1 : 0))
    add(side, i, winner, w, w.visits, true)
    add(side, i, loser, l, loserVisits, false)
    addPlayerVisits(players, winner, i, w, w.visits, true)
    addPlayerVisits(players, loser, i, l, loserVisits, false)
    wins[winner] += 1
    starter = 1 - starter
    legNo += 1
  }
  for (const s of [side, ...players]) {
    s.legs[2 * i] = wins[0]
    s.legs[2 * i + 1] = wins[1]
  }
}

/** A csapatos szimuláció (húzásonként visszaadja a vezérlést, mint az egyéni). */
export async function runTeamSimulation(input: TeamSimInput): Promise<TeamSimResult> {
  const started = performance.now()
  const { setup, draws, perDraw } = input
  const size = input.a.length
  const count = draws * perDraw
  const side = createStore(count, setup.legsToWin)
  const players = Array.from({ length: 2 * size }, () => createStore(count, setup.legsToWin))
  const counters = newCounters()
  const scratch: Pair = [newTeamLeg(), newTeamLeg()]
  const legChances = new Float64Array(draws)
  let lastYield = performance.now()

  for (let d = 0; d < draws; d++) {
    const rand = makeRand((input.seed + Math.imul(d + 1, 0x9e3779b1)) >>> 0)
    const q = Math.min(0.999, Math.max(0.001, quantile(input.legCurve, (d + 0.5) / draws)))
    legChances[d] = q
    const pa = input.a.map((b) => drawParams(b, rand))
    const pb = input.b.map((b) => drawParams(b, rand))
    for (let k = 0; k < perDraw; k++) playTeamMatch(side, players, d * perDraw + k, setup, pa, pb, q, rand, scratch, counters)
    if (performance.now() - lastYield > 40) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
      lastYield = performance.now()
    }
  }
  const ms = performance.now() - started
  const wrap = (store: ScenarioStore): SimResult => ({ setup, store, draws, perDraw, legChances, counters, ms })
  return { side: wrap(side), players: players.map(wrap) }
}
