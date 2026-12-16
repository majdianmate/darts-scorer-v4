import { quantile } from '../curve'
import type { Curve } from '../curve'
import { drawParams } from './params'
import type { PlayerBase, PlayerParams } from './params'
import { makeRand } from './rng'
import { newTeamLeg, teamLeg } from './team-leg'
import type { TeamLeg } from './team-leg'

const MAX_TRIES = 400

/** Egy oldal egy legének körei: a pontok, a dobó (a csapaton belüli sorszám) és a nyilak száma. */
export interface SampleSide {
  scores: number[]
  who: number[]
  darts: number[]
}

export interface SampleLeg {
  /** Melyik oldal kezdett (0 = A, 1 = B) és melyik nyerte a leget. */
  starter: 0 | 1
  winner: 0 | 1
  a: SampleSide
  b: SampleSide
  /** A záró kör maradéka (a kiszálló értéke). */
  finish: number
}

/** Egy játékos összesítése a mintameccsen (az A oldal játékosai, majd a B oldaliak). */
export interface SamplePlayer {
  points: number
  darts: number
  maxVisit: number
  maxCheckout: number
  checkouts: number[]
}

export interface SampledMatch {
  legs: SampleLeg[]
  score: [number, number]
  /** Az A oldal leg-nyerési esélye, amivel ez a minta készült. */
  legChance: number
  players: SamplePlayer[]
}

export interface SampleInput {
  legsToWin: number
  startingScore: number
  a: readonly PlayerBase[]
  b: readonly PlayerBase[]
  legCurve: Curve
  seed: number
}

const side = (leg: TeamLeg, visits: number): SampleSide => ({
  scores: Array.from(leg.scores.subarray(0, visits)),
  who: Array.from(leg.who.subarray(0, visits)),
  darts: Array.from(leg.darts.subarray(0, visits)),
})

/**
 * Egyetlen szimulált meccs, körről körre (a meccs azonosítójából és egy sorszámból képzett magból, ezért mindig ugyanaz): egy lehetséges
 * lefutás. A leg-esélyt és a játékosok paramétereit a bizonytalanságukból húzza, a legek kimenetele ugyanúgy a leg-esélyhez igazodik,
 * mint a fogadások szimulációjában. Egy oldalon több játékos is lehet (csapat): ők sorban váltják egymást.
 */
export function sampleMatch(input: SampleInput): SampledMatch {
  const rand = makeRand(input.seed)
  const n = input.legsToWin
  const size = input.a.length
  const q = Math.min(0.999, Math.max(0.001, quantile(input.legCurve, rand())))
  const pa: PlayerParams[] = input.a.map((b) => drawParams(b, rand))
  const pb: PlayerParams[] = input.b.map((b) => drawParams(b, rand))
  const scratch: [TeamLeg, TeamLeg] = [newTeamLeg(), newTeamLeg()]
  const players: SamplePlayer[] = Array.from({ length: 2 * size }, () => ({ points: 0, darts: 0, maxVisit: 0, maxCheckout: 0, checkouts: [] }))
  const legs: SampleLeg[] = []
  const wins: [number, number] = [0, 0]
  let starter: 0 | 1 = rand() < 0.5 ? 0 : 1

  while (wins[0] < n && wins[1] < n) {
    const target = rand() < q ? 0 : 1
    const offset = legs.length % size
    let winner: 0 | 1 = target
    for (let tries = 0; tries < MAX_TRIES; tries++) {
      teamLeg(pa, offset, input.startingScore, rand, scratch[0])
      teamLeg(pb, offset, input.startingScore, rand, scratch[1])
      winner = scratch[0].visits < scratch[1].visits || (scratch[0].visits === scratch[1].visits && starter === 0) ? 0 : 1
      if (winner === target) break
    }
    const w = winner === 0 ? scratch[0] : scratch[1]
    const l = winner === 0 ? scratch[1] : scratch[0]
    const loserVisits = Math.max(0, w.visits - (starter === winner ? 1 : 0))
    const loser = (1 - winner) as 0 | 1
    for (const [who, leg, visits] of [[winner, w, w.visits], [loser, l, loserVisits]] as const) {
      for (let k = 0; k < visits; k++) {
        const p = players[who * size + (leg.who[k] ?? 0)]
        const score = leg.scores[k] ?? 0
        p.points += score
        p.darts += leg.darts[k] ?? 0
        if (score > p.maxVisit) p.maxVisit = score
      }
    }
    const finisher = players[winner * size + (w.who[w.visits - 1] ?? 0)]
    finisher.checkouts.push(w.finishValue)
    if (w.finishValue > finisher.maxCheckout) finisher.maxCheckout = w.finishValue
    const a = winner === 0 ? side(w, w.visits) : side(l, loserVisits)
    const b = winner === 1 ? side(w, w.visits) : side(l, loserVisits)
    legs.push({ starter, winner, a, b, finish: w.finishValue })
    wins[winner] += 1
    starter = (1 - starter) as 0 | 1
  }
  return { legs, score: wins, legChance: q, players }
}
