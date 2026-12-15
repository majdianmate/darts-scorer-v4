import { PredictionEngine } from '../engine'
import type { WinInput } from '../types'
import { EloModel } from './elo-model'
import { HeadToHeadModel } from './head-to-head-model'
import { LegHeadToHeadModel } from './leg-head-to-head-model'
import { LegRecordModel } from './leg-record-model'
import { OverallRecordModel } from './overall-record-model'

/**
 * A win-modellek SÚLYAI: ITT lehet fixálni őket. Az oldalon a csúszkákkal próbálgathatók, a "Copy as code" gomb pedig
 * ebbe a formába másolja a beállított értékeket. 0 = a modell ki van kapcsolva.
 */
export const WIN_WEIGHTS = {
  overall: 1,
  headToHead: 1,
  elo: 1,
  legRecord: 1,
  legHeadToHead: 1,
} as const

export type WinModelId = keyof typeof WIN_WEIGHTS
export type WinWeights = Record<WinModelId, number>

/** A win-predikció motorja a megadott súlyokkal. Új modell = új osztály + egy sor itt. */
export function createWinEngine(weights: WinWeights = WIN_WEIGHTS): PredictionEngine<WinInput> {
  return new PredictionEngine<WinInput>([
    new OverallRecordModel(weights.overall),
    new HeadToHeadModel(weights.headToHead),
    new EloModel(weights.elo),
    new LegRecordModel(weights.legRecord),
    new LegHeadToHeadModel(weights.legHeadToHead),
  ])
}
