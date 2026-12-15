/** Egy fogadás egy állítás a meccsről: alany + metrika (+ összehasonlítás és határ). */
export type SubjectKind = 'MATCH' | 'TEAM' | 'PLAYER'
export type Metric =
  | 'WINNER'
  | 'FINAL_LEGS'
  | 'FINAL_SCORE'
  | 'HIGHEST_CHECKOUT'
  | 'ANY_CHECKOUT'
  | 'HIGHEST_VISIT'
  | 'AVERAGE'
  | 'DARTS_THROWN'
  // Régi metrikák: a már megkötött fogadások elszámolásához maradnak, újat már nem lehet nyitni rájuk.
  | 'CHECKOUT_PCT'
  | 'SCORES_100'
  | 'HAS_180'
export type Op = '>' | '>=' | '=' | '<=' | '<'

export const OPS: Op[] = ['>', '>=', '=', '<=', '<']
export const OP_LABEL: Record<Op, string> = { '>': '>', '>=': '≥', '=': '=', '<=': '≤', '<': '<' }

export const METRIC_VALUES = ['WINNER', 'FINAL_LEGS', 'FINAL_SCORE', 'HIGHEST_CHECKOUT', 'ANY_CHECKOUT', 'HIGHEST_VISIT', 'AVERAGE', 'DARTS_THROWN', 'CHECKOUT_PCT', 'SCORES_100', 'HAS_180'] as const

interface MetricDef {
  label: string
  /** Van-e összehasonlítás + határ (a WINNER és a HAS_180 nincs). */
  numeric: boolean
  /** Mely műveletek választhatók (folytonos értéknél az "=" értelmetlen). */
  ops: Op[]
  min: number
  max: number
  step: number
  /** A határ alapértéke az építőben. */
  start: number
  /** Már nem nyitható új fogadás rá. */
  legacy?: boolean
}

export const METRICS: Record<Metric, MetricDef> = {
  WINNER: { label: 'Winner', numeric: false, ops: [], min: 0, max: 0, step: 1, start: 0 },
  FINAL_LEGS: { label: 'Legs won', numeric: true, ops: OPS, min: 0, max: 21, step: 1, start: 2 },
  FINAL_SCORE: { label: 'Final score', numeric: true, ops: ['='], min: 0, max: 2121, step: 1, start: 200 },
  HIGHEST_CHECKOUT: { label: 'Highest checkout', numeric: true, ops: OPS, min: 0, max: 170, step: 1, start: 80 },
  ANY_CHECKOUT: { label: 'A checkout', numeric: true, ops: OPS, min: 2, max: 170, step: 1, start: 40 },
  HIGHEST_VISIT: { label: 'Highest visit', numeric: true, ops: OPS, min: 0, max: 180, step: 1, start: 140 },
  AVERAGE: { label: 'Average', numeric: true, ops: ['<', '>'], min: 0, max: 180, step: 0.5, start: 50 },
  DARTS_THROWN: { label: 'Darts thrown', numeric: true, ops: OPS, min: 3, max: 5000, step: 1, start: 60 },
  CHECKOUT_PCT: { label: 'Checkout %', numeric: true, ops: OPS, min: 0, max: 100, step: 1, start: 30, legacy: true },
  SCORES_100: { label: '100+ scores', numeric: true, ops: OPS, min: 0, max: 500, step: 1, start: 3, legacy: true },
  HAS_180: { label: 'Will there be a 180', numeric: false, ops: [], min: 0, max: 0, step: 1, start: 0, legacy: true },
}

/**
 * Melyik alanyhoz mely metrikák választhatók. A szabályok:
 *  - ha a csapat egy főből áll, csak a játékosra lehet fogadni (a csapat ugyanaz, értelmetlen);
 *  - több fős csapatnál a győztes és a legek a csapatra szólnak, a statisztikák (checkout, átlag ...) a játékosokra;
 *  - a meccs szintű: legnagyobb checkout, legnagyobb kör, összes nyíl, leg-eredmény.
 */
export function metricsFor(kind: SubjectKind, teamSize: number): Metric[] {
  if (kind === 'MATCH') return ['FINAL_SCORE', 'HIGHEST_CHECKOUT', 'HIGHEST_VISIT', 'DARTS_THROWN']
  if (kind === 'TEAM') return teamSize >= 2 ? ['WINNER', 'FINAL_LEGS'] : []
  const stats: Metric[] = ['HIGHEST_CHECKOUT', 'ANY_CHECKOUT', 'HIGHEST_VISIT', 'AVERAGE', 'DARTS_THROWN']
  return teamSize === 1 ? ['WINNER', 'FINAL_LEGS', ...stats] : stats
}

export interface Claim {
  kind: SubjectKind
  /** Az alany neve: csapat / játékos neve, a meccsnél "Match". */
  subjectName: string
  metric: Metric
  op: Op | null
  line: number | null
  /** A két csapat / játékos neve (a leg-eredményhez). */
  teams?: [string, string]
}

/** Az állítás érvényes-e: a metrika az alanyhoz való (`teamSize`: a csapatok létszáma), a határ a tartományban van. */
export function isValidClaim(kind: SubjectKind, metric: Metric, op: Op | null, line: number | null, teamSize = 1): boolean {
  if (!metricsFor(kind, teamSize).includes(metric)) return false
  const def = METRICS[metric]
  if (!def.numeric) return op === null && line === null
  if (op === null || line === null || !def.ops.includes(op) || !Number.isFinite(line)) return false
  if (metric === 'FINAL_SCORE') return Number.isInteger(line) && line >= 0
  return line >= def.min && line <= def.max
}

export const compare = (value: number, op: Op, line: number): boolean => {
  switch (op) {
    case '>': return value > line
    case '>=': return value >= line
    case '=': return value === line
    case '<=': return value <= line
    case '<': return value < line
  }
}

const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

/** "N or more", "more than N", "N or fewer", "fewer than N", "exactly N" */
function amount(op: Op, line: number, word: { more: string; less: string }): string {
  const n = num(line)
  switch (op) {
    case '>=': return `${n} ${word.more}`
    case '>': return `more than ${n}`
    case '<=': return `${n} ${word.less}`
    case '<': return `${word.less === 'or less' ? 'less' : 'fewer'} than ${n}`
    case '=': return `exactly ${n}`
  }
}
const MORE_LESS = { more: 'or more', less: 'or less' }

/** A leg-eredmény kódolása egy számba: az első csapat legjei × 100 + a másodiké (pl. 2–1 → 201). */
export const encodeScore = (a: number, b: number) => a * 100 + b
export const decodeScore = (line: number): [number, number] => [Math.floor(line / 100), line % 100]

/** Az állítás olvasható szövege, pl. "Máté averages 60 or more", "Bull Gang win the match", "Lili hits a checkout of 100 or more". */
export function describeClaim(c: Claim, plural = c.kind === 'TEAM'): string {
  const who = c.kind === 'MATCH' ? 'Match' : c.subjectName
  const verb = (one: string, many: string) => (plural ? many : one)
  const op = c.op
  const line = c.line
  const withLine = op !== null && line !== null
  switch (c.metric) {
    case 'WINNER':
      return `${who} ${verb('wins', 'win')} the match`
    case 'FINAL_LEGS':
      return withLine ? `${who} ${verb('wins', 'win')} ${op === '>=' ? 'at least' : op === '>' ? 'more than' : op === '<=' ? 'at most' : op === '<' ? 'fewer than' : 'exactly'} ${num(line)} ${line === 1 && op !== '<=' && op !== '<' ? 'leg' : 'legs'}` : who
    case 'FINAL_SCORE': {
      if (line === null) return 'Final score'
      const [x, y] = decodeScore(line)
      const t = c.teams
      return t ? `Final score: ${t[0]} ${x}–${y} ${t[1]}` : `Final score ${x}–${y}`
    }
    case 'HIGHEST_CHECKOUT':
      if (!withLine) return who
      if (op === '>=' || op === '>') return `${who} ${verb('hits', 'hit')} a checkout of ${amount(op, line, MORE_LESS)}`
      return `${who}${c.kind === 'MATCH' ? '' : verb("'s", "'s")} best checkout is ${amount(op, line, MORE_LESS)}`
    case 'ANY_CHECKOUT': {
      if (!withLine) return who
      const n = num(line)
      const q = op === '>=' ? `of ${n} or more` : op === '>' ? `of more than ${n}` : op === '<=' ? `of ${n} or less` : op === '<' ? `below ${n}` : `of exactly ${n}`
      return `${who} ${verb('hits', 'hit')} a checkout ${q}`
    }
    case 'HIGHEST_VISIT':
      if (!withLine) return who
      if ((op === '>=' || op === '=') && line === 180) return c.kind === 'MATCH' ? 'There will be a 180' : `${who} ${verb('throws', 'throw')} a 180`
      return `${who}${c.kind === 'MATCH' ? '' : "'s"} best visit is ${amount(op, line, MORE_LESS)}`
    case 'AVERAGE':
      if (!withLine) return who
      return `${who} ${verb('averages', 'average')} ${amount(op, line, MORE_LESS)}`
    case 'DARTS_THROWN': {
      if (!withLine) return who
      const n = num(line)
      const q = op === '=' ? `exactly ${n}` : op === '>=' ? `${n} or more` : op === '>' ? `more than ${n}` : op === '<=' ? `${n} or fewer` : `fewer than ${n}`
      return `${who} ${verb('throws', 'throw')} ${q} darts`
    }
    case 'CHECKOUT_PCT':
      return withLine ? `${who} checkout % ${OP_LABEL[op]} ${num(line)}` : who
    case 'SCORES_100':
      return withLine ? `${who} 100+ scores ${OP_LABEL[op]} ${num(line)}` : who
    case 'HAS_180':
      return c.kind === 'MATCH' ? 'There will be a 180' : `${who} ${verb('throws', 'throw')} a 180`
  }
}

/** Egy oldal szorzója: a pot és az oldal tétjének aránya (a `stake` a még le nem tett, tervezett tét). */
export function multiplier(sideStake: number, pot: number, stake = 0): number {
  const side = sideStake + stake
  return side <= 0 ? 1 : (pot + stake) / side
}

/** Ennyit fizetne a tét, ha az oldal nyer (kerekítés lefelé; a maradék a legkorábbi nyertesé). */
export const paysOut = (sideStake: number, pot: number, stake: number): number => Math.floor(stake * multiplier(sideStake, pot, stake))
