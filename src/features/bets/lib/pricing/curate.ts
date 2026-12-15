import { valueOf } from '#/features/predictions/lib/sim/markets'
import { encodeScore } from '../claim'
import type { Op } from '../claim'
import { priceClaim } from './book'
import type { Book, Priced } from './book'
import type { SimResult } from '#/features/predictions/lib/sim/run'
import type { ClaimSpec, Side } from './spec'

const spec = (metric: ClaimSpec['metric'], side: Side, op: Op | null, line: number | null, slot?: number): ClaimSpec => (slot === undefined ? { metric, side, op, line } : { metric, side, op, line, slot })

/** A jelöltek közül a kínálható, megadott célesélyhez legközelebbi; ugyanazt az eseményt nem adja kétszer (`taken`). */
function pickNearest(book: Book, candidates: ClaimSpec[], target: number, taken: Set<string>): Priced | null {
  let best: Priced | null = null
  for (const c of candidates) {
    const p = priceClaim(book, c)
    if (!p || p.unavailable !== null || taken.has(p.key)) continue
    if (!best || Math.abs(p.probability - target) < Math.abs(best.probability - target)) best = p
  }
  if (best) taken.add(best.key)
  return best
}

/** Egész vonalak egy szimulált mennyiség percentiliseiből (a darts / átlag jelöltekhez). */
function quantileLines(sim: SimResult, kind: 'dartsThrown' | 'average', subject: 'match' | 'A' | 'B', step: number): number[] {
  const values: number[] = []
  for (let i = 0; i < sim.store.count; i++) {
    const v = valueOf(kind, subject, sim.store, i)
    if (v !== null) values.push(v)
  }
  values.sort((a, b) => a - b)
  const lines = new Set<number>()
  for (const q of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) {
    const v = values[Math.min(values.length - 1, Math.floor(q * values.length))] ?? 0
    lines.add(Math.round(v / step) * step - (kind === 'average' ? 0.5 : 0.5))
  }
  return [...lines].filter((x) => x > 0)
}

/**
 * A meccs "házi" fogadásai: a szimulált világból kiválasztott, kínálható (5–90% esélyű, elég adatú) piacok.
 *  - Győztes: mindig (a meccs alap fogadása);
 *  - Legek: a pontos eredmények (rövid meccsnél) és a megnyert legek;
 *  - Statisztikák (csak teljes szimulációnál): legnagyobb checkout, legnagyobb kör, átlag játékosonként, összes nyíl.
 * Az azonos eseményt jelentő piacból csak egy kerül be.
 */
export function curateMarkets(book: Book): Priced[] {
  const { support, legsToWin: n } = book.input
  const taken = new Set<string>()
  const out: Priced[] = []
  const add = (p: Priced | null) => {
    if (p) out.push(p)
  }

  // A győztes mindig kerül a listára (akkor is, ha egy oldal nagy esélyes)
  const winner = priceClaim(book, spec('WINNER', 'A', null, null))
  if (winner) {
    taken.add(winner.key)
    out.push(winner)
  }
  if (support === 'none' || support === 'winner') return out

  if (n <= 4) {
    for (let k = 0; k < n; k++) {
      for (const line of [encodeScore(n, k), encodeScore(k, n)]) add(pickNearest(book, [spec('FINAL_SCORE', 'MATCH', '=', line)], 0.25, taken))
    }
  }
  if (n >= 3) {
    for (const side of ['A', 'B'] as const) add(pickNearest(book, Array.from({ length: n - 1 }, (_, i) => spec('FINAL_LEGS', side, '>=', i + 1)), 0.5, taken))
  }
  if (support !== 'full') return out

  // Statisztikák játékosonként: egy az egy ellen az A és B játékos, csapatos meccsen a csapatok minden tagja
  const { teamSize } = book.input
  const targets: { side: 'A' | 'B'; slot: number | undefined }[] =
    teamSize >= 2
      ? book.input.roster.map((_, slot) => ({ side: slot < teamSize ? 'A' : 'B', slot }))
      : [{ side: 'A', slot: undefined }, { side: 'B', slot: undefined }]
  for (const t of targets) {
    add(pickNearest(book, [40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170].map((x) => spec('HIGHEST_CHECKOUT', t.side, '>=', x, t.slot)), 0.3, taken))
  }
  for (const t of targets) {
    const sim = t.slot === undefined ? book.sim : book.players?.[t.slot]
    if (sim) add(pickNearest(book, quantileLines(sim, 'average', t.slot === undefined ? t.side : 'A', 1).map((x) => spec('AVERAGE', t.side, '>', x, t.slot)), 0.5, taken))
  }
  for (const t of targets) {
    add(pickNearest(book, [100, 120, 140, 160, 180].map((x) => spec('HIGHEST_VISIT', t.side, '>=', x, t.slot)), 0.35, taken))
  }
  add(pickNearest(book, quantileLines(book.sim, 'dartsThrown', 'match', 3).map((x) => spec('DARTS_THROWN', 'MATCH', '>', x)), 0.5, taken))
  return out
}

