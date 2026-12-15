import { METRICS, type Metric, type Op, type SubjectKind } from './claim'

/**
 * Szorzók: minél valószínűtlenebb az állítás, annál többet fizet. A szorzó az állítás valószínűségéből jön
 * (a játékos / csapat eddigi statisztikájából), így a "az átlag ≥ 1" szinte semmit, az "átlag ≥ 150" nagyon sokat ér.
 * Tiszta függvények, az adatbázist nem érintik (a statisztikát a hívó adja át).
 */

/** Az igaz oldal (AGREE) és a hamis oldal (AGAINST) szorzója. */
export interface Odds {
  /** Az állítás igazságának valószínűsége (0–1, szűkítve). */
  p: number
  agree: number
  against: number
}

/** Egy mutató eddigi értékei meccsenként: hány meccs, átlag, szórás. */
export interface Prior {
  n: number
  mean: number
  sd: number
}

export interface OddsContext {
  /** A választott alany eddigi statisztikája az adott mutatóra (hiányzik, ha nincs adat). */
  prior?: Prior
  /** WINNER: a csapat győzelmi esélye (pl. ELO-ból), 0–1. */
  pWin?: number
  /** HAS_180: 180-ak várható száma a meccsen (az alanyra). */
  lambda180?: number
  /** A meccs hány legig tart (a legek alapértéke ebből jön). */
  legsToWin?: number
}

/** Szorzó-határok és a bank "élő" haszna: a fair szorzó 92%-a fizet. */
export const ODDS = { edge: 0.92, min: 1.01, max: 25, pMin: 0.01, pMax: 0.99, shrinkK: 3 } as const

/** Alapértékek, ha az alanynak nincs (elég) előélete: [átlag, szórás] meccsenként. */
const DEFAULTS: Record<Exclude<Metric, 'WINNER' | 'HAS_180'>, { mean: number; sd: number; integer: boolean }> = {
  FINAL_LEGS: { mean: 2, sd: 1.3, integer: true },
  HIGHEST_CHECKOUT: { mean: 60, sd: 35, integer: true },
  AVERAGE: { mean: 45, sd: 12, integer: false },
  CHECKOUT_PCT: { mean: 25, sd: 15, integer: false },
  DARTS_THROWN: { mean: 150, sd: 60, integer: true },
  SCORES_100: { mean: 3, sd: 2.5, integer: true },
}

/** A standard normál eloszlás eloszlásfüggvénye (Abramowitz–Stegun közelítés). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989423 * Math.exp((-z * z) / 2)
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return z > 0 ? 1 - p : p
}

const clampP = (p: number) => Math.min(ODDS.pMax, Math.max(ODDS.pMin, p))

/** A kevés adatú előéletet az alapérték felé húzza (3 meccsnyi súllyal). */
export function shrink(prior: Prior | undefined, def: { mean: number; sd: number }): { mean: number; sd: number } {
  if (!prior || prior.n <= 0) return def
  const w = prior.n / (prior.n + ODDS.shrinkK)
  return { mean: w * prior.mean + (1 - w) * def.mean, sd: Math.max(def.sd * 0.5, w * prior.sd + (1 - w) * def.sd) }
}

/**
 * P(X op line) normális közelítéssel; az egész értékű mutatóknál félegység-korrekcióval.
 * A mutatók nem lehetnek negatívak, ezért az eloszlást 0-nál levágjuk (a negatív rész súlyát a többi között osztjuk szét).
 * Így a "= 0" és a "≤ 0" ugyanazt az esélyt kapja, a "< 0" pedig lehetetlen (0).
 */
export function probabilityOf(op: Op, line: number, mean: number, sd: number, integer: boolean): number {
  const h = integer ? 0.5 : 0
  const raw = (x: number) => normalCdf((x - mean) / sd)
  const below = raw(-h) // a 0 alá eső (lehetetlen) rész
  const mass = Math.max(1 - below, 1e-9)
  /** A levágott eloszlásfüggvény: P(X ≤ x) a megengedett értékek között. */
  const cdf = (x: number) => Math.max(0, raw(x) - below) / mass
  switch (op) {
    case '>=': return 1 - cdf(line - h)
    case '>': return 1 - cdf(line + h)
    case '<=': return cdf(line + h)
    case '<': return cdf(line - h)
    case '=': return integer ? cdf(line + 0.5) - cdf(line - 0.5) : cdf(line + 0.05) - cdf(line - 0.05)
  }
}

/** Az állítás valószínűsége a hívó adataiból. */
export function claimProbability(metric: Metric, op: Op | null, line: number | null, kind: SubjectKind, ctx: OddsContext): number {
  if (metric === 'WINNER') return clampP(ctx.pWin ?? 0.5)
  if (metric === 'HAS_180') return clampP(1 - Math.exp(-(ctx.lambda180 ?? (kind === 'MATCH' ? 0.35 : 0.12))))
  if (!METRICS[metric].numeric || op === null || line === null) return 0.5
  const def = DEFAULTS[metric]
  const base =
    metric === 'FINAL_LEGS' && ctx.legsToWin ? { mean: ctx.legsToWin * 0.7, sd: Math.max(1, ctx.legsToWin * 0.45) } : { mean: def.mean, sd: def.sd }
  const { mean, sd } = shrink(ctx.prior, base)
  return clampP(probabilityOf(op, line, mean, Math.max(sd, 0.01), def.integer))
}

/** Valószínűség → szorzó (a tét SZORZATA, a tét is benne van: 2.0 = dupla). */
export function oddsFromP(p: number): number {
  const m = ODDS.edge / p
  return Math.round(Math.min(ODDS.max, Math.max(ODDS.min, m)) * 100) / 100
}

export function oddsFor(metric: Metric, op: Op | null, line: number | null, kind: SubjectKind, ctx: OddsContext): Odds {
  const p = claimProbability(metric, op, line, kind, ctx)
  return { p, agree: oddsFromP(p), against: oddsFromP(1 - p) }
}

/** A vesztes oldal tétjéből ennyi része jut a nyerteseknek (a többit a bank viszi). */
export const LOSER_SHARE = 0.25

/**
 * Egy nyertes tét kifizetése: tét × szorzó + a vesztesek tétjeinek LOSER_SHARE-e, a nyertes tétjének arányában.
 * (Ez tükrözi a settle_bet SQL-függvényt; a kijelzett előnézethez kell.)
 */
export function winnerPayout(stake: number, multiplier: number, winnersStake: number, losersStake: number): number {
  const share = winnersStake > 0 ? Math.floor((LOSER_SHARE * losersStake * stake) / winnersStake) : 0
  return Math.floor(stake * multiplier) + share
}