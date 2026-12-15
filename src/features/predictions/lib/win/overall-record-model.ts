import { betaCurve } from '../curve'
import { PredictionModel } from '../engine'
import type { ModelResult } from '../engine'
import type { WinInput } from '../types'
import { strengthCurve } from './strength'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`

/**
 * ÖSSZMÉRLEG: A és B teljes nyerési mérlege (mindenki ellen) összehasonlítva.
 * A két nyerési arány különböző ellenfelekre vonatkozik, ezért nem átlagoljuk, hanem erőként (esély-arány, Bradley–Terry) vetjük össze (lásd `strength.ts`).
 * A meccs hosszát nem ismeri: a meccsek győzelmeit számolja, bármilyen hosszúak voltak.
 */
export class OverallRecordModel extends PredictionModel<WinInput> {
  readonly id = 'overall'
  readonly label = 'Overall record'
  readonly description = "Both players' match win rates against everyone, compared as relative strength (Bradley–Terry)."

  predict({ a, b }: WinInput): ModelResult {
    const na = a.wins + a.losses
    const nb = b.wins + b.losses
    const inputs = [
      { label: `${a.name} record`, value: `${a.wins}–${a.losses}${na ? ` (${pct(a.wins / na)})` : ''}` },
      { label: `${b.name} record`, value: `${b.wins}–${b.losses}${nb ? ` (${pct(b.wins / nb)})` : ''}` },
    ]
    if (na === 0 || nb === 0) return { curve: null, inputs, note: `${na === 0 ? a.name : b.name} has no matches yet.` }

    const ma = (1 + a.wins) / (2 + na)
    const mb = (1 + b.wins) / (2 + nb)
    const strengthA = ma / (1 - ma)
    const strengthB = mb / (1 - mb)
    return {
      curve: strengthCurve(betaCurve(1 + a.wins, 1 + a.losses), betaCurve(1 + b.wins, 1 + b.losses)),
      inputs: [
        ...inputs,
        { label: 'Strength (odds)', value: `${strengthA.toFixed(2)} vs ${strengthB.toFixed(2)}` },
        { label: 'Point estimate', value: pct(strengthA / (strengthA + strengthB)) },
      ],
    }
  }
}
