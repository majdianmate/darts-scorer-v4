import { mixture  } from './curve'
import type {Curve} from './curve';

/** Egy modell eredménye: a görbe és a táblázat sorai (mi alapján jött ki). */
export interface ModelResult {
  /** Null: ehhez nincs adat, a keverés kihagyja ezt a modellt. */
  curve: Curve | null
  /** A bemenő számok olvasható formában (a táblázathoz). */
  inputs: { label: string; value: string }[]
  /** Rövid megjegyzés, pl. "nincs egymás elleni meccs". */
  note?: string
}

/**
 * A predikciós modellek közös ősosztálya. Minden modell egy leszármazott: megadja a nevét, leírását, és a `predict`-ben
 * egy bemenetből görbét számol. A `weight` a modell súlya a keverésben (0 = kikapcsolva); ez modellenként külön állítható.
 */
export abstract class PredictionModel<TInput> {
  abstract readonly id: string
  abstract readonly label: string
  abstract readonly description: string

  constructor(public weight: number) {}

  abstract predict(input: TInput): ModelResult
}

/** Egy modell lefutása: az eredménye és a részesedése a végső keverékben. */
export interface ModelRun {
  id: string
  label: string
  description: string
  weight: number
  /** A keverésbeli arány (0–1): a súly osztva a ténylegesen használt modellek súlyának összegével. */
  share: number
  result: ModelResult
}

export interface EngineRun {
  models: ModelRun[]
  /** A modellek súlyozott átlaga; null, ha egyik modellnek sincs adata. */
  blended: Curve | null
}

/**
 * Az alap motor: lefuttatja a modelleket ugyanazon a bemeneten, és a görbéiket súlyozott átlaggal (keverékkel) egyesíti.
 * Új piac (győztes, legnagyobb kiszálló, 100+ dobás ...) = új leszármazott modellek és egy új engine példány; maga a motor nem változik.
 */
export class PredictionEngine<TInput> {
  constructor(private readonly models: readonly PredictionModel<TInput>[]) {}

  run(input: TInput): EngineRun {
    const results = this.models.map((m) => ({ model: m, result: m.predict(input) }))
    const used = results.filter((r) => r.result.curve !== null && r.model.weight > 0)
    const total = used.reduce((a, r) => a + r.model.weight, 0)
    const blended = mixture(used.flatMap((r) => (r.result.curve ? [{ curve: r.result.curve, weight: r.model.weight }] : [])))
    return {
      blended,
      models: results.map(({ model, result }) => ({
        id: model.id,
        label: model.label,
        description: model.description,
        weight: model.weight,
        share: result.curve !== null && model.weight > 0 && total > 0 ? model.weight / total : 0,
        result,
      })),
    }
  }
}
