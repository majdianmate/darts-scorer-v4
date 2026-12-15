/**
 * A nyitáskor rögzített modell-pillanatkép egy fogadáshoz (a `bets.model` JSON): ebből rajzol az "Why these odds?" panel és a
 * történet mini-grafikonja, így a görbe és a szorzó mindig egyezik, akkor is, ha az adatok később változnak.
 */
export interface BetModel {
  v: 1
  /** Az állítás átlagos esélye (0–1) és a 90%-os tartománya. */
  p: number
  low: number
  high: number
  /** Az esély sűrűségének görbéje `MODEL_BINS` sávban (0–100%). */
  curve: number[]
  /** Rövid bizonyíték-sorok ("Night Shift: 29/48 matches ...") és a minta nagysága. */
  evidence: string[]
  /** Az alany neve (a grafikon jelmagyarázatához). */
  label?: string
  /** Az "átlagos játékos" referencia-görbéje (szaggatott), ha van hozzá adat: ugyanolyan sávozás, mint a `curve`. */
  ref?: number[]
}

export const MODEL_BINS = 50

/** A 200 sávos görbe tömörítése 50 sávra (4 sáv átlaga, 3 tizedesre kerekítve). */
export function compactCurve(curve: readonly number[]): number[] {
  const group = Math.max(1, Math.floor(curve.length / MODEL_BINS))
  return Array.from({ length: MODEL_BINS }, (_, i) => {
    let sum = 0
    for (let k = 0; k < group; k++) sum += curve[i * group + k] ?? 0
    return Math.round((sum / group) * 1000) / 1000
  })
}

/** A tárolt JSON ellenőrzése (régi vagy hibás sor: null). */
export function parseModel(raw: unknown): BetModel | null {
  if (!raw || typeof raw !== 'object') return null
  const m = raw as Partial<BetModel>
  if (m.v !== 1 || typeof m.p !== 'number' || typeof m.low !== 'number' || typeof m.high !== 'number' || !Array.isArray(m.curve) || m.curve.length === 0) return null
  return { v: 1, p: m.p, low: m.low, high: m.high, curve: m.curve.map((x) => (typeof x === 'number' ? x : 0)), evidence: Array.isArray(m.evidence) ? m.evidence.filter((e): e is string => typeof e === 'string') : [],
    label: typeof m.label === 'string' ? m.label : undefined,
    ref: Array.isArray(m.ref) && m.ref.length > 0 ? m.ref.map((x) => (typeof x === 'number' ? x : 0)) : undefined }
}
