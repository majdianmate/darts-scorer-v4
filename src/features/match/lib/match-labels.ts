import type { MatchView } from './match-view'

export const STATUS = {
  ONGOING: { label: 'Live', className: 'bg-primary text-primary-foreground' },
  ENDED: { label: 'Finished', className: 'bg-[var(--mt-ink)] text-white' },
  ABANDONED: { label: 'Abandoned', className: 'bg-muted text-muted-foreground' },
} as const

const OUT = { DOUBLE: 'Double out', STRAIGHT: 'Straight out', MASTER: 'Master out' } as const

/** Pl.: "501 · Double out · First to 3 sets · first to 3 legs" */
export function matchLine(m: Pick<MatchView, 'structure' | 'game'>): string {
  const { structure: s, game } = m
  const rule = s.format === 'FIRST_TO' ? 'First to' : 'Best of'
  const legs = s.setsToWin ? `First to ${s.setsToWin} sets · ${rule.toLowerCase()} ${s.legs} legs` : `${rule} ${s.legs} legs`
  return `${game.startingScore} · ${game.inMode === 'DOUBLE' ? 'Double in · ' : ''}${OUT[game.outMode]} · ${legs}`
}

const WHEN = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
/** "Dec 12, 00:41" */
export const startedLabel = (iso: string) => WHEN.format(new Date(iso))
