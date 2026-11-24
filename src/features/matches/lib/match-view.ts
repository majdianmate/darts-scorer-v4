import type { MatchListItem } from '../types/match.types'

export const STATUS = {
  ONGOING: { label: 'Live', className: 'bg-[#2DD4BF] text-[#1F2937]' },
  ENDED: { label: 'Finished', className: 'bg-[var(--mt-ink)] text-white' },
  ABANDONED: { label: 'Abandoned', className: 'bg-muted text-muted-foreground' },
} as const

const OUT = { DOUBLE: 'Double out', STRAIGHT: 'Straight out', MASTER: 'Master out' } as const

export interface X01Config {
  startingScore: number
  inMode: 'STRAIGHT' | 'DOUBLE'
  outMode: 'DOUBLE' | 'STRAIGHT' | 'MASTER'
  /** Kiszállónál megkérdezi, hány nyilat dobtál és hányat a kiszállóra (total módban). Alapból be. */
  askCheckout: boolean
  /** Mentés után teljes képernyős pontszám + konfetti. Alapból be. */
  celebrate: boolean
}

/** A meccs `gameConfig` JSON-jából az X01 beállítások (hiányzó/hibás mezőre alapértékkel). */
export function x01Config(raw: unknown): X01Config {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  return {
    startingScore: typeof o.startingScore === 'number' ? o.startingScore : 501,
    inMode: o.inMode === 'DOUBLE' ? 'DOUBLE' : 'STRAIGHT',
    outMode: o.outMode === 'STRAIGHT' || o.outMode === 'MASTER' ? o.outMode : 'DOUBLE',
    askCheckout: o.askCheckout !== false,
    celebrate: o.celebrate !== false,
  }
}

/** Pl.: "501 · Double out · First to 3 sets · first to 3 legs" */
export function matchLine(m: Pick<MatchListItem, 'matchFormat' | 'numberOfLegs' | 'setsToWin' | 'gameConfig'>): string {
  const c = x01Config(m.gameConfig)
  const rule = m.matchFormat === 'FIRST_TO' ? 'First to' : 'Best of'
  const legs = m.setsToWin ? `First to ${m.setsToWin} sets · ${rule.toLowerCase()} ${m.numberOfLegs} legs` : `${rule} ${m.numberOfLegs} legs`
  return `${c.startingScore} · ${OUT[c.outMode]} · ${legs}`
}

const WHEN = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
export const startedLabel = (d: Date) => WHEN.format(d)