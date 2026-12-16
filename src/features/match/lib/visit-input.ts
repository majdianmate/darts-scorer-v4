export type Mult = 'S' | 'D' | 'T'
export const MULTS: Mult[] = ['S', 'D', 'T']
export const MULT_VALUE: Record<Mult, number> = { S: 1, D: 2, T: 3 }
export type OutMode = 'DOUBLE' | 'STRAIGHT' | 'MASTER'

export interface DartEntry {
  value: number
  mult: Mult
  /** Célzott érték (csak "dart + target" módban). */
  aimValue: number | null
  aimMult: Mult | null
  /** Board módban: a nyíl helye a táblán (a tábla sugara = 1, közép = 0,0); a gyors "Miss" gombnál nincs. */
  x?: number | null
  y?: number | null
  /** Board módban: a célzott pont helye. */
  aimX?: number | null
  aimY?: number | null
}

/** Kiszállónál (total módban) megadott adatok: hány nyíl ment el, és ebből hány a kiszállóra. */
export interface Finish {
  dartsThrown?: number
  doubleAttempts: number
}

/** Egy beírt kör. `setRemaining`: az "r" parancs, a score ilyenkor a (korábbi maradék − megadott maradék). */
export interface Visit {
  score: number
  force: boolean
  setRemaining: boolean
  darts: DartEntry[] | null
  /** Csak kiszállónál, ha a játék kéri (total módban). */
  finish?: Finish
}

export type Check =
  | { state: 'empty' }
  | { state: 'error'; message: string }
  | { state: 'ok'; message: string; visit: Visit }

export interface Cell { text: string; mult: Mult }

/** A kör pontszámának szabálya (max 180, bust, double/master out mellett 1 nem maradhat). */
export function scoreProblem(score: number, remaining: number, outMode: OutMode): string | null {
  if (score > 180) return 'Max 180 per visit'
  if (score > remaining) return `Bust: ${score} is too much`
  if (outMode !== 'STRAIGHT' && remaining - score === 1) return 'Bust: it would leave 1'
  return null
}

const scored = (score: number, remaining: number) => (remaining - score === 0 ? `Scored ${score} → checkout` : `Scored ${score} → ${remaining - score} left`)

/** Total mód: "60" vagy "r 140" (maradék). */
export function checkTotal(text: string, remaining: number, outMode: OutMode): Check {
  const t = text.trim().toLowerCase()
  if (!t) return { state: 'empty' }
  if (t === 'r') return { state: 'empty' }
  const m = t.match(/^(?:(r)\s*)?(\d{1,3})(?:\s*(r))?$/)
  if (!m || (m[1] && m[3])) return { state: 'error', message: 'Type a number, optionally with r' }
  const cmd = m[1] ?? m[3]
  const n = Number(m[2])

  if (cmd === 'r') {
    if (n > remaining) return { state: 'error', message: `Remaining can't be more than ${remaining}` }
    if (outMode !== 'STRAIGHT' && n === 1) return { state: 'error', message: "Can't have 1 left" }
    const score = remaining - n
    return { state: 'ok', message: `Remaining set to ${n} (scored ${score})`, visit: { score, force: false, setRemaining: true, darts: null } }
  }
  const problem = scoreProblem(n, remaining, outMode)
  if (problem) return { state: 'error', message: problem }
  return { state: 'ok', message: scored(n, remaining), visit: { score: n, force: false, setRemaining: false, darts: null } }
}

/** Egy nyíl mezőjének hibája (null = rendben). */
export function segmentProblem(text: string, mult: Mult): string | null {
  if (!text) return null
  const n = Number(text)
  if (n > 20 && n !== 25) return 'A dart can only score 1–20 or 25'
  if (n === 25 && mult === 'T') return "There's no treble 25"
  return null
}

export const dartPoints = (text: string, mult: Mult) => (text ? Number(text) * MULT_VALUE[mult] : 0)

/** Nyilankénti mód: `thrown` = a dobott, `aimed` = a célzott (csak "dart + target" módban). */
export function checkDarts(thrown: Cell[], aimed: Cell[] | null, remaining: number, outMode: OutMode): Check {
  const bad = [...(aimed ?? []), ...thrown].map((c) => segmentProblem(c.text, c.mult)).find(Boolean)
  if (bad) return { state: 'error', message: bad }
  if (thrown.every((c) => !c.text)) return { state: 'empty' }

  const score = thrown.reduce((s, c) => s + dartPoints(c.text, c.mult), 0)
  const problem = scoreProblem(score, remaining, outMode)
  if (problem) return { state: 'error', message: problem }

  const darts: DartEntry[] = thrown.map((c, i) => {
    const a = aimed?.[i]
    return {
      value: c.text ? Number(c.text) : 0,
      mult: c.mult,
      aimValue: a?.text ? Number(a.text) : null,
      aimMult: a?.text ? a.mult : null,
    }
  })
  return { state: 'ok', message: scored(score, remaining), visit: { score, force: false, setRemaining: false, darts } }
}