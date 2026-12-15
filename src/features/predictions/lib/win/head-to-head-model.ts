import { betaCurve } from '../curve'
import { PredictionModel  } from '../engine'
import type {ModelResult} from '../engine';
import type { WinInput } from '../types'

/**
 * EGYMÁS ELLENI MÉRLEG: csak A és B közvetlen meccsei. A görbe Beta(1 + A győzelmei, 1 + B győzelmei):
 * kevés meccsnél széles (kevés a bizonyíték), sok meccsnél szűk, így a mintaszám magától beleszól a súlyába a keverésben.
 */
export class HeadToHeadModel extends PredictionModel<WinInput> {
  readonly id = 'headToHead'
  readonly label = 'Head-to-head'
  readonly description = 'Only the matches between the two players.'

  predict({ a, b, headToHead }: WinInput): ModelResult {
    const n = headToHead.aWins + headToHead.bWins
    const inputs = [{ label: 'Head-to-head', value: `${a.name} ${headToHead.aWins}–${headToHead.bWins} ${b.name}` }]
    if (n === 0) return { curve: null, inputs, note: 'They never played each other.' }
    return {
      curve: betaCurve(1 + headToHead.aWins, 1 + headToHead.bWins),
      inputs: [...inputs, { label: 'Observed', value: `${((headToHead.aWins / n) * 100).toFixed(1)}% (${n} matches)` }],
    }
  }
}
