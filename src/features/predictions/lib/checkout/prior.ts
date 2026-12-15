import type { OutMode } from '#/features/match/engine/checkout'
import { canCheckOutInVisit } from '#/features/match/lib/stats/finish'
import { exact, totals } from './pool'
import type { CheckoutPlayer, FinishCount } from './types'

/** Hány képzelt környi erősséggel húzzuk a mindenki-arányt az adott maradékról az összes maradék átlaga felé (ahol kevés a próbálkozás). */
export const POPULATION_STRENGTH = 10
/** Hány képzelt sikerrel húzzuk a játékos erejét az átlagoshoz (kevés adatnál ne lehessen nagyon jó vagy nagyon rossz). */
export const SKILL_STRENGTH = 3

export interface PopulationRate {
  /** Az összevont arány az adott maradékra (a kevés adat esetén az összes maradék arányához húzva). */
  rate: number
  attempts: number
  hits: number
}

/** Mindenki összesített rátája egy maradékra; null, ha egyáltalán nincs adat. */
export function populationRate(population: readonly FinishCount[], x: number): PopulationRate | null {
  const all = totals(population)
  if (all.attempts === 0) return null
  const own = exact(population, x)
  const base = all.hits / all.attempts
  return { rate: (own.hits + POPULATION_STRENGTH * base) / (own.attempts + POPULATION_STRENGTH), attempts: own.attempts, hits: own.hits }
}

const skillCache = new WeakMap<readonly FinishCount[], WeakMap<CheckoutPlayer, number>>()

/**
 * A játékos ereje mindenkihez képest: a tényleges sikerei osztva azzal, amennyi az átlagos játékosnak sikerült volna UGYANAZOKBÓL a maradékokból
 * (a nehezebb maradékokat dobó játékos ettől nem lesz "rossz"). 1 = átlagos, 0,5 = fele annyi sikere van, 2 = kétszer annyi.
 * Kevés adatnál az 1 felé húzzuk.
 */
export function skillOf(player: CheckoutPlayer, population: readonly FinishCount[]): number {
  const cached = skillCache.get(population)?.get(player)
  if (cached !== undefined) return cached
  let expected = 0
  for (const c of player.byValue) expected += c.attempts * (populationRate(population, c.x)?.rate ?? 0)
  const skill = (totals(player.byValue).hits + SKILL_STRENGTH) / (expected + SKILL_STRENGTH)
  const perPlayer = skillCache.get(population) ?? new WeakMap<CheckoutPlayer, number>()
  perPlayer.set(player, skill)
  skillCache.set(population, perPlayer)
  return skill
}

export interface Prior {
  population: PopulationRate
  skill: number
  /** A kiinduló esély: a mindenki-arány a játékos erejével szorozva. */
  mean: number
}

/** A játékos kiinduló becslése egy maradékra: mindenki aránya az adott maradékról, a játékos erejéhez igazítva. Null, ha nincs adat. */
export function priorFor(player: CheckoutPlayer, population: readonly FinishCount[], x: number): Prior | null {
  const pop = populationRate(population, x)
  if (!pop) return null
  const skill = skillOf(player, population)
  return { population: pop, skill, mean: Math.min(0.95, Math.max(0.002, pop.rate * skill)) }
}

/** A mindenki-átlag vonala a profilhoz: minden kiszállható maradékra az összevont arány. */
export function populationProfile(population: readonly FinishCount[], outMode: OutMode, maxX: number): { x: number; mean: number; attempts: number }[] {
  const out: { x: number; mean: number; attempts: number }[] = []
  for (let x = 2; x <= maxX; x++) {
    if (!canCheckOutInVisit(x, outMode)) continue
    const r = populationRate(population, x)
    if (r) out.push({ x, mean: r.rate, attempts: r.attempts })
  }
  return out
}
