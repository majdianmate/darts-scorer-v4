import { BarChart3, History, Settings, Undo2 } from 'lucide-react'
import type { BoardView } from '../lib/board-view'
import { matchLine } from '../lib/match-view'
import type { MatchDetail } from '../types/match.types'
import { DockButton } from './dock-button'
import { MatchMenu } from './match-menu'
import { MatchTimer } from './match-timer'

interface Props {
  match: MatchDetail
  legNumber: number
  /** Nem használt: a timer a meccs kezdetétől számol. Kivehető a hívó helyről. */
  since?: Date
  /** Nem használt: a timer a meccs végéig számol. Kivehető a hívó helyről. */
  until?: Date | null
  view: BoardView
  onView: (v: BoardView) => void
  /** Játékos-e a megnézője (visszavonás). */
  isPlayer: boolean
  canUndo: boolean
  onUndo: () => void
  /** Futó meccsen a játékos módosíthat (beállítások). */
  canControl: boolean
  onOpenSettings: () => void
}

/** A meccs felső gombsora: leg, idő (a meccs kezdetétől a végéig), statisztika, történet, visszavonás, beállítások, menü. */
export function MatchBar({ match, legNumber, view, onView, isPlayer, canUndo, onUndo, canControl, onOpenSettings }: Props) {
  const title = [match.club?.name ?? 'Friends match', matchLine(match)].join(' · ').toUpperCase()
  const toggle = (v: BoardView) => onView(view === v ? 'score' : v)

  return (
    <div className="mt-box-sm flex items-center gap-2 bg-card p-2 text-foreground">
      <span className="-rotate-2 border-2 border-[var(--mt-ink)] bg-warning px-2.5 py-1 text-sm font-black uppercase text-[#1F2937]">Leg {legNumber}</span>
      <MatchTimer since={new Date(match.startedAt)} until={match.endedAt ? new Date(match.endedAt) : null} />
      <span className="ml-1 flex items-center gap-2 border-l-2 border-dashed border-foreground/25 pl-3">
        <DockButton label="Stats" active={view === 'stats'} onClick={() => toggle('stats')}><BarChart3 className="size-5" strokeWidth={3} /></DockButton>
        <DockButton label="History" active={view === 'history'} onClick={() => toggle('history')}><History className="size-5" strokeWidth={3} /></DockButton>
        {isPlayer && <DockButton label="Undo last visit" disabled={!canUndo} onClick={onUndo}><Undo2 className="size-5" strokeWidth={3} /></DockButton>}
        {canControl && <DockButton label="Match settings" onClick={onOpenSettings}><Settings className="size-5" strokeWidth={3} /></DockButton>}
        <MatchMenu title={title} back={match.club ? { kind: 'club', clubId: match.club.id } : { kind: 'matches' }} />
      </span>
    </div>
  )
}