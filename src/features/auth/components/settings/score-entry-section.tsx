import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useMe } from '#/features/matches/hooks/use-me'
import { useSetScoreEntry } from '#/features/auth/hooks/use-set-score-entry'
import { SCORE_ENTRIES, SCORE_ENTRY_INFO, type ScoreEntryMode } from '#/features/auth/lib/score-entry'
import { Panel } from './layout'

const box = 'grid place-items-center border-2 border-[var(--st-ink)] font-black'
const go = 'block h-full w-3 shrink-0 bg-[#2DD4BF]'

/** Kis "képernyőkép" a beviteli módról. */
function Mini({ children }: { children: ReactNode }) {
  return (
    <span className="relative block h-20 w-full overflow-hidden bg-background">
      <span className="absolute inset-x-3 inset-y-4 flex items-stretch gap-1.5">{children}</span>
    </span>
  )
}

const MINIS: Record<ScoreEntryMode, ReactNode> = {
  TOTAL: (
    <Mini>
      <span className={cn(box, 'flex-1 text-lg')}>60</span>
      <span className={go} />
    </Mini>
  ),
  DARTS: (
    <Mini>
      {['20', '20', '20'].map((v, i) => <span key={i} className={cn(box, 'flex-1 text-sm')}>{v}</span>)}
      <span className={go} />
    </Mini>
  ),
  DARTS_TARGETS: (
    <Mini>
      {['T20', 'S5', 'D1'].map((v, i) => (
        <span key={i} className={cn(box, 'flex-1 content-center gap-0.5 text-[11px] leading-none')}>
          <span>{v}</span>
          <span className="size-2.5 rounded-full border-2 border-[var(--st-ink)] bg-[#F59E0B]" />
        </span>
      ))}
      <span className={go} />
    </Mini>
  ),
}

export function ScoreEntrySection() {
  const { data: me, error, refetch } = useMe()
  const set = useSetScoreEntry()
  const current: ScoreEntryMode = me?.scoreEntry ?? 'TOTAL'

  return (
    <Panel className="p-5 md:p-6">
      {error && (
        <p className="mb-4 border-2 border-[var(--st-ink)] bg-warning/20 p-3 text-sm font-bold">
          Could not load your setting: {error.message}{' '}
          <button type="button" onClick={() => refetch()} className="underline">Retry</button>
        </p>
      )}

      <div role="radiogroup" aria-label="Score entry" className="grid gap-4 sm:grid-cols-3">
        {SCORE_ENTRIES.map((mode) => {
          const on = current === mode
          const info = SCORE_ENTRY_INFO[mode]
          return (
            <button key={mode} type="button" role="radio" aria-checked={on} disabled={set.isPending} onClick={() => !on && set.mutate(mode)}
              className={cn('st-focus relative border-[3px] border-[var(--st-ink)] bg-card text-left transition-all duration-200', on ? 'shadow-[0_0_0_4px_var(--turquoise)] -translate-y-0.5' : 'hover:-translate-y-0.5 hover:shadow-[var(--st-hard-sm)]')}>
              {on && <span className="st-pop st-label absolute -right-2 -top-3 z-10 flex items-center gap-1 border-2 border-[var(--st-ink)] bg-primary px-1.5 py-0.5 text-[9px] text-primary-foreground"><Check className="size-3" strokeWidth={4} /> On</span>}
              <span className="block border-b-[3px] border-[var(--st-ink)]">{MINIS[mode]}</span>
              <span className="block p-3">
                <span className="st-display block text-base">{info.label}</span>
                <span className="st-label block text-[9px] text-muted-foreground">{info.sub}</span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="st-mono mt-5 border-t-[3px] border-dashed border-[var(--st-ink)] pt-4 text-[11px] text-muted-foreground">
        Only you see this. In every match your throws are entered the way you picked here.
      </p>
    </Panel>
  )
}