import { betaCurve } from '../curve'
import { PredictionModel } from '../engine'
import type { ModelResult } from '../engine'
import { toMatchCurve } from '../match-length'
import type { WinInput } from '../types'

/**
 * EGYMÁS ELLENI LEGEK: A és B közvetlen meccseinek legjei. Beta(1 + A legei, 1 + B legei) a leg-esélyre, majd a meccshossz függvénye.
 * Egy 5 leges meccsből akár 5–9 megfigyelés is lesz, így kevés közös meccsből is használható.
 */
export class LegHeadToHeadModel extends PredictionModel<WinInput> {
  readonly id = 'legHeadToHead'
  readonly label = 'Head-to-head legs'
  readonly description = 'Legs played between the two players, converted to the chosen match length.'

  predict({ a, b, headToHead, legsToWin }: WinInput): ModelResult {
    const n = headToHead.aLegWins + headToHead.bLegWins
    const inputs = [{ label: 'Head-to-head legs', value: `${a.name} ${headToHead.aLegWins}–${headToHead.bLegWins} ${b.name}` }]
    if (n === 0) return { curve: null, inputs, note: 'They have no common legs.' }
    return {
      curve: toMatchCurve(betaCurve(1 + headToHead.aLegWins, 1 + headToHead.bLegWins), legsToWin),
      inputs: [...inputs, { label: 'Per leg', value: `${((headToHead.aLegWins / n) * 100).toFixed(1)}% (${n} legs)` }, { label: 'Match length', value: `first to ${legsToWin}` }],
    }
  }
}
