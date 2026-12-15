import { betaCurve } from '../curve'
import { PredictionModel  } from '../engine'
import type {ModelResult} from '../engine';
import type { WinInput } from '../types'

export interface EloOptions {
  /** A görbe "meccsnyi" erőssége, ha az ELO-t egyik játékos sem játszotta még meg. */
  baseConcentration: number
  /** Ennyivel nő a meccsek számával (a két játékos közül a kevesebbel). */
  perMatch: number
  /** A felső határ: az ELO sem lehet bármennyire biztos. */
  maxConcentration: number
}

/**
 * ELO: a két ELO-ból a klasszikus képlettel egy várható nyerési esély (q0 = 1 / (1 + 10^((ELO_B − ELO_A) / 400))).
 * Ez egyetlen szám, ezért egy Beta görbe köré tesszük, amelynek szélességét az adja, hány meccsből áll az ELO:
 * koncentráció = alap + meccsek × lépés (felső határral). Kevés meccsnél tehát széles, vagyis kevésbé számít.
 */
export class EloModel extends PredictionModel<WinInput> {
  readonly id = 'elo'
  readonly label = 'ELO rating'
  readonly description = 'Expected result from the two ELO ratings; the more matches behind them, the narrower the curve.'

  constructor(
    weight: number,
    private readonly options: EloOptions = { baseConcentration: 2, perMatch: 1, maxConcentration: 40 },
  ) {
    super(weight)
  }

  predict({ a, b }: WinInput): ModelResult {
    const q = 1 / (1 + 10 ** ((b.elo - a.elo) / 400))
    const k = Math.min(this.options.maxConcentration, this.options.baseConcentration + this.options.perMatch * Math.min(a.eloMatches, b.eloMatches))
    return {
      curve: betaCurve(Math.max(q * k, 0.01) + 1, Math.max((1 - q) * k, 0.01) + 1),
      inputs: [
        { label: 'ELO', value: `${a.elo} vs ${b.elo}` },
        { label: 'ELO matches', value: `${a.eloMatches} / ${b.eloMatches}` },
        { label: 'Expected', value: `${(q * 100).toFixed(1)}%` },
        { label: 'Confidence (matches)', value: k.toFixed(0) },
      ],
    }
  }
}
