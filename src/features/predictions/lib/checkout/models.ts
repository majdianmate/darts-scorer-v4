import { betaCurve } from '../curve'
import { PredictionModel } from '../engine'
import type { ModelResult } from '../engine'
import { exact, totals } from './pool'
import { priorFor } from './prior'
import type { CheckoutInput } from './types'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`

/**
 * PONTOS MARADÉK: a játékos saját körei pontosan erről a maradékról (hányszor próbálta, hányszor szállt ki), egy kiinduló feltevésből indulva.
 *
 * Kevés körnél a saját számokból nem lehet biztosat mondani (11 elhibázott kör sem jelent 0%-ot), ezért a becslés kiindulása
 * MINDENKI összevont aránya erről a maradékról, a játékos erejéhez igazítva (lásd `prior.ts`). A kiindulás `priorStrength` képzelt kör erősségű:
 * minél több saját kör van a maradékról, annál kevésbé számít. Ha a játékosnak soha nem volt köre onnan, a becslés a kiindulás maga.
 */
export class ExactValueModel extends PredictionModel<CheckoutInput> {
  readonly id = 'exact'
  readonly label = 'Exact value'
  readonly description = "Own tries and successes on exactly this score, starting from everyone's rate on it (adjusted to the player's level)."

  constructor(
    weight: number,
    private readonly priorStrength = 8,
  ) {
    super(weight)
  }

  predict({ target, player, population }: CheckoutInput): ModelResult {
    const own = exact(player.byValue, target)
    const prior = priorFor(player, population, target)
    const inputs = [{ label: `Own visits at ${target}`, value: `${own.hits} / ${own.attempts}${own.attempts ? ` (${pct(own.hits / own.attempts)})` : ''}` }]

    if (!prior) {
      // Nincs mindenki-adat: a játékos általános rátájából indulunk (és csak akkor van becslés, ha volt saját köre).
      const all = totals(player.byValue)
      if (own.attempts === 0) return { curve: null, inputs, note: `Nobody has data on ${target}.` }
      const base = all.attempts > 0 ? Math.min(0.99, Math.max(0.01, all.hits / all.attempts)) : 0.1
      return { curve: betaCurve(base * this.priorStrength + own.hits, (1 - base) * this.priorStrength + own.attempts - own.hits), inputs: [...inputs, { label: 'Starting point', value: `${pct(base)} (own overall)` }] }
    }

    const n0 = this.priorStrength
    return {
      curve: betaCurve(prior.mean * n0 + own.hits, (1 - prior.mean) * n0 + own.attempts - own.hits),
      inputs: [
        ...inputs,
        { label: `Everyone at ${target}`, value: `${prior.population.hits} / ${prior.population.attempts} (${pct(prior.population.rate)})` },
        { label: 'Player vs everyone', value: `×${prior.skill.toFixed(2)}` },
        { label: 'Starting point', value: pct(prior.mean) },
      ],
      note: own.attempts === 0 ? 'No own visits: estimate from everyone, adjusted to the player.' : undefined,
    }
  }
}
