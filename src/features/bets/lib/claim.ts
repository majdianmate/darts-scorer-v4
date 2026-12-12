/** Egy fogadás egy állítás a meccsről: alany + metrika (+ összehasonlítás és határ). */
export type SubjectKind = 'MATCH' | 'TEAM' | 'PLAYER'
export type Metric = 'WINNER' | 'FINAL_LEGS' | 'HIGHEST_CHECKOUT' | 'AVERAGE' | 'CHECKOUT_PCT' | 'DARTS_THROWN' | 'SCORES_100' | 'HAS_180'
export type Op = '>' | '>=' | '=' | '<=' | '<'

export const OPS: Op[] = ['>', '>=', '=', '<=', '<']
export const OP_LABEL: Record<Op, string> = { '>': '>', '>=': '≥', '=': '=', '<=': '≤', '<': '<' }

interface MetricDef {
  label: string
  /** Van-e összehasonlítás + határ (a WINNER és a HAS_180 igen / nem). */
  numeric: boolean
  min: number
  max: number
  step: number
  /** A határ alapértéke az építőben. */
  start: number
}

export const METRICS: Record<Metric, MetricDef> = {
  WINNER: { label: 'Winner', numeric: false, min: 0, max: 0, step: 1, start: 0 },
  FINAL_LEGS: { label: 'Final score (legs)', numeric: true, min: 0, max: 50, step: 1, start: 3 },
  HIGHEST_CHECKOUT: { label: 'Highest checkout', numeric: true, min: 0, max: 170, step: 1, start: 60 },
  AVERAGE: { label: 'Average', numeric: true, min: 0, max: 180, step: 0.5, start: 60 },
  CHECKOUT_PCT: { label: 'Checkout %', numeric: true, min: 0, max: 100, step: 1, start: 30 },
  DARTS_THROWN: { label: 'Darts thrown', numeric: true, min: 0, max: 5000, step: 1, start: 150 },
  SCORES_100: { label: '100+ scores', numeric: true, min: 0, max: 500, step: 1, start: 3 },
  HAS_180: { label: 'Will there be a 180', numeric: false, min: 0, max: 0, step: 1, start: 0 },
}

/** Melyik alanyhoz mely metrikák választhatók (a Winner és a Final score csak csapatnál: a játékos a csapata része). */
export const METRICS_FOR: Record<SubjectKind, Metric[]> = {
  MATCH: ['HIGHEST_CHECKOUT', 'DARTS_THROWN', 'SCORES_100', 'HAS_180'],
  TEAM: ['WINNER', 'FINAL_LEGS', 'HIGHEST_CHECKOUT', 'AVERAGE', 'CHECKOUT_PCT', 'DARTS_THROWN', 'SCORES_100', 'HAS_180'],
  PLAYER: ['HIGHEST_CHECKOUT', 'AVERAGE', 'CHECKOUT_PCT', 'DARTS_THROWN', 'SCORES_100', 'HAS_180'],
}

export interface Claim {
  kind: SubjectKind
  /** Az alany neve: csapat / játékos neve, a meccsnél "Match". */
  subjectName: string
  metric: Metric
  op: Op | null
  line: number | null
}

/** Az állítás érvényes-e (a metrika az alanyhoz való, a határ a tartományban van). */
export function isValidClaim(kind: SubjectKind, metric: Metric, op: Op | null, line: number | null): boolean {
  if (!METRICS_FOR[kind].includes(metric)) return false
  const def = METRICS[metric]
  if (!def.numeric) return op === null && line === null
  if (op === null || line === null || !OPS.includes(op) || !Number.isFinite(line)) return false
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

/** Az állítás olvasható szövege, pl. "Máté's average ≥ 60", "Bull Gang wins the match", "There will be a 180". */
export function describeClaim(c: Claim): string {
  const who = c.kind === 'MATCH' ? 'Match' : c.subjectName
  const cmp = c.op !== null && c.line !== null ? `${OP_LABEL[c.op]} ${num(c.line)}` : ''
  switch (c.metric) {
    case 'WINNER': return `${who} wins the match`
    case 'HAS_180': return c.kind === 'MATCH' ? 'There will be a 180' : `${who} will throw a 180`
    case 'FINAL_LEGS': return `${who} final score ${cmp} legs`
    case 'HIGHEST_CHECKOUT': return `${who} highest checkout ${cmp}`
    case 'AVERAGE': return `${c.kind === 'MATCH' ? who : `${who}'s`} average ${cmp}`
    case 'CHECKOUT_PCT': return `${who} checkout % ${cmp}`
    case 'DARTS_THROWN': return `${who} darts thrown ${cmp}`
    case 'SCORES_100': return `${who} 100+ scores ${cmp}`
  }
}

/** Egy oldal szorzója: a pot és az oldal tétjének aránya (a `stake` a még le nem tett, tervezett tét). */
export function multiplier(sideStake: number, pot: number, stake = 0): number {
  const side = sideStake + stake
  return side <= 0 ? 1 : (pot + stake) / side
}

/** Ennyit fizetne a tét, ha az oldal nyer (kerekítés lefelé; a maradék a legkorábbi nyertesé). */
export const paysOut = (sideStake: number, pot: number, stake: number): number => Math.floor(stake * multiplier(sideStake, pot, stake))