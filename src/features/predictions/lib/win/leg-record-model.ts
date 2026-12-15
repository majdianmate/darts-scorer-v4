import { betaCurve, curveStats } from '../curve'
import { PredictionModel } from '../engine'
import type { ModelResult } from '../engine'
import { toMatchCurve } from '../match-length'
import type { WinInput } from '../types'
import { strengthCurve } from './strength'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`

/**
 * LEG-MÉRLEG: ugyanaz, mint az összmérleg, de a legekből tanul (egy meccsből több leg-megfigyelés lesz, ezért keskenyebb a görbe),
 * és a meccs hosszát is figyelembe veszi: a leg-esélyből a "first to N" függvény (lásd `match-length.ts`) csinál meccs-esélyt.
 * Hosszabb meccsen a favorit esélye nő.
 */
export class LegRecordModel extends PredictionModel<WinInput> {
  readonly id = 'legRecord'
  readonly label = 'Leg record'
  readonly description = 'Win rate per leg (more data), converted to the chosen match length.'

  predict({ a, b, legsToWin }: WinInput): ModelResult {
    const na = a.legWins + a.legLosses
    const nb = b.legWins + b.legLosses
    const inputs = [
      { label: `${a.name} legs`, value: `${a.legWins}–${a.legLosses}${na ? ` (${pct(a.legWins / na)})` : ''}` },
      { label: `${b.name} legs`, value: `${b.legWins}–${b.legLosses}${nb ? ` (${pct(b.legWins / nb)})` : ''}` },
    ]
    if (na === 0 || nb === 0) return { curve: null, inputs, note: `${na === 0 ? a.name : b.name} has no legs yet.` }

    const legCurve = strengthCurve(betaCurve(1 + a.legWins, 1 + a.legLosses), betaCurve(1 + b.legWins, 1 + b.legLosses))
    return {
      curve: toMatchCurve(legCurve, legsToWin),
      inputs: [...inputs, { label: 'Chance per leg', value: pct(curveStats(legCurve).mean) }, { label: 'Match length', value: `first to ${legsToWin}` }],
    }
  }
}
