import { Link } from '@tanstack/react-router'
import { Play, Radio, Target } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { LiveMatch } from './live-match'

const live = 'sb-label inline-flex items-center gap-2 text-[11px] tracking-[0.2em]'

function LiveDot() {
  return (
    <span className="relative inline-flex size-2.5">
      <span className="sb-ping absolute inset-0 rounded-full bg-warning" />
      <span className="relative inline-flex size-2.5 rounded-full border-2 border-[var(--sb-ink)] bg-warning" />
    </span>
  )
}

interface LiveMatchCardProps {
  match: LiveMatch | null
  collapsed: boolean
  onNavigate?: () => void
}

function CollapsedLink({ match, onNavigate }: { match: LiveMatch | null; onNavigate?: () => void }) {
  const cls = cn(
    'sb-focus sb-press mx-auto flex size-12 flex-col items-center justify-center gap-0.5 border-[3px] border-[var(--sb-ink)]',
    match ? 'bg-warning text-primary-foreground' : 'bg-[var(--sb-paper)]',
  )
  const inner = (
    <>
      {match ? <Radio className="size-5" strokeWidth={2.5} /> : <Target className="size-5" strokeWidth={2.5} />}
      <span className="sb-label text-[8px] tracking-widest">{match ? 'Live' : 'Start'}</span>
    </>
  )
  return match ? (
    <Link to="/match/$matchId" params={{ matchId: match.id }} onClick={onNavigate} aria-label="Resume live match" className={cls}>{inner}</Link>
  ) : (
    <Link to="/match/new" search={{}} onClick={onNavigate} aria-label="Start a match" className={cls}>{inner}</Link>
  )
}

export function LiveMatchCard({ match, collapsed, onNavigate }: LiveMatchCardProps) {
  if (collapsed) {
    return (
      <CollapsedLink match={match} onNavigate={onNavigate} />
    )
  }

  if (!match) {
    return (
      <div className="sb-rise border-[3px] border-dashed border-[var(--sb-ink)] bg-background p-3 text-center">
        <Target className="mx-auto size-8" strokeWidth={2.2} />
        <p className="sb-display mt-2 text-[13px]">No live match</p>
        <p className="sb-label mt-1 text-[9px] tracking-[0.18em] text-muted-foreground">Throw the first dart</p>
        <Link
          to="/match/new"
          search={{}}
          onClick={onNavigate}
          className="sb-focus sb-press-sm sb-display mt-3 flex items-center justify-center gap-2 border-[3px] border-[var(--sb-ink)] bg-primary py-2 text-[12px] text-primary-foreground"
        >
          <Play className="size-3.5 fill-current" /> Start match
        </Link>
      </div>
    )
  }

  const [a, b] = match.players
  const row = (p: typeof a, n: number) => (
    <div className={cn('flex items-center gap-2.5 px-2.5 py-1.5', p.throwing ? 'bg-primary/25 sb-hatch' : 'sb-hatch')}>
      <span className={cn('sb-mono grid size-6 shrink-0 place-items-center border-2 border-[var(--sb-ink)] text-[12px] font-black', p.throwing ? 'bg-warning text-primary-foreground' : 'bg-background')}>{n}</span>
      <span className="min-w-0 flex-1">
        <span className="sb-display block truncate text-[12px] leading-tight">{p.name}</span>
        <span className="sb-label flex items-center gap-1 text-[8px] tracking-[0.16em] text-muted-foreground">
          {p.throwing && <span aria-hidden className="text-warning">▶</span>}
          {p.throwing ? 'Throwing' : 'Waiting'}
        </span>
      </span>
      <span className="sb-display text-[30px] leading-none tabular-nums">{p.remaining}</span>
    </div>
  )

  return (
    <div className="sb-rise border-[3px] border-[var(--sb-ink)] bg-background shadow-[var(--sb-hard)]">
      <div className="flex items-center justify-between bg-[var(--sb-ink)] px-2.5 py-1.5 text-[var(--sb-paper)]">
        <span className={live}><LiveDot /> Live</span>
        <span className="sb-label text-[9px] tracking-[0.12em]">{match.label}</span>
      </div>
      <div aria-hidden className="sb-hazard h-1.5" />
      {row(a, 1)}
      <div className="h-[3px] bg-[var(--sb-ink)]" />
      {row(b, 2)}
      <div className="flex items-center justify-between border-t-[3px] border-[var(--sb-ink)] px-2.5 py-2">
        <span className="sb-label text-[9px] tracking-[0.18em] text-muted-foreground">
          Legs <span className="sb-mono ml-1 text-[13px] font-black tracking-normal text-foreground">{match.legs[0]}–{match.legs[1]}</span>
        </span>
        <Link
          to="/match/$matchId"
          params={{ matchId: match.id }}
          onClick={onNavigate}
          className="sb-focus sb-press-sm sb-display flex items-center gap-1.5 border-[3px] border-[var(--sb-ink)] bg-primary px-2.5 py-1 text-[11px] text-primary-foreground"
        >
          <Play className="size-3 fill-current" /> Resume
        </Link>
      </div>
    </div>
  )
}