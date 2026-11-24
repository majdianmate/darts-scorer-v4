import { Settings } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { matchLine, STATUS } from '../lib/match-view'
import type { MatchDetail, MatchPlayerItem, MatchTeamItem } from '../types/match.types'
import { DockButton } from './dock-button'
import { MatchMenu } from './match-menu'
import { MatchTimer } from './match-timer'
import { PlayerAvatar } from './player-avatar'

interface Props {
  match: MatchDetail
  team: MatchTeamItem | null
  player: MatchPlayerItem | null
  remaining: number | null
  legNumber: number
  since: Date
  until: Date | null
  canControl: boolean
  onOpenSettings: () => void
}

export function ControlDock({ match, team, player, remaining, legNumber, since, until, canControl, onOpenSettings }: Props) {
  const live = match.status === 'ONGOING'
  const title = [match.club?.name ?? 'Friends match', matchLine(match)].join(' · ').toUpperCase()

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[min(26rem,calc(100vw-2rem))] space-y-3">
      <div className="mt-box-sm flex items-center gap-2 bg-card p-2 text-foreground">
        <span className="-rotate-2 border-2 border-[var(--mt-ink)] bg-warning px-2.5 py-1 text-sm font-black uppercase text-[#1F2937]">Leg {legNumber}</span>
        <MatchTimer since={since} until={until} />
        <span className="ml-auto flex items-center gap-2">
          {canControl && <DockButton label="Match settings" onClick={onOpenSettings}><Settings className="size-5" strokeWidth={3} /></DockButton>}
          <MatchMenu title={title} back={match.club ? { kind: 'club', clubId: match.club.id } : { kind: 'matches' }} />
        </span>
      </div>

      {!live ? (
        <p className="mt-box-sm bg-card px-4 py-3 text-sm font-black uppercase text-foreground">Match {STATUS[match.status].label.toLowerCase()}</p>
      ) : !canControl ? (
        <p className="mt-box-sm bg-card px-4 py-3 text-sm font-black uppercase text-foreground">You're watching live</p>
      ) : !team || !player ? (
        <p className="mt-box-sm bg-card px-4 py-3 text-sm font-black uppercase text-foreground">Tap a team to pick who throws first</p>
      ) : (
        <div className="mt-box-sm flex items-center gap-3 p-3" style={{ background: team.color, color: onColor(team.color) }}>
          <PlayerAvatar name={player.name} image={player.image} guest={!player.userId} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[11px] font-black uppercase tracking-wider">{team.name} · needs {remaining ?? '–'}</p>
            <p className="truncate text-xl font-black uppercase">{player.name}</p>
          </div>
        </div>
      )}
    </div>
  )
}