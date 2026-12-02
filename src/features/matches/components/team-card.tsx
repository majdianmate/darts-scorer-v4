import { ArrowDown, ArrowUp, Download, UserPlus, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'
import { MAX_PLAYERS, TEAM_LETTERS, type Candidate, type TeamDraft } from '../lib/new-match-state'
import { ColorPicker } from './color-picker'
import { PlayerAvatar } from './player-avatar'
import { SquadIcon } from '#/features/clubs/components/squad-icon'
import { SQUAD_ICONS } from '#/features/clubs/lib/squad-icons'
import { EloBadge } from './elo-badge'

interface Props {
  index: number
  team: TeamDraft
  /** A többi csapat színei. */
  taken: string[]
  onChange: (team: TeamDraft) => void
  onAdd: () => void
  /** Csak klub-meccsnél van squad-import. */
  onImport?: () => void
}

const Label = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="mb-2.5 flex items-baseline justify-between">
    <p className="text-xs font-black uppercase tracking-wider">{children}</p>
    {right}
  </div>
)

const iconBtn = 'grid size-8 shrink-0 place-items-center rounded-md border-2 border-[var(--mt-ink)] bg-card hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-card'
const action = 'mt-box-sm mt-press inline-flex items-center gap-2 px-5 py-3 text-sm font-black uppercase'

export function TeamCard({ index, team, taken, onChange, onAdd, onImport }: Props) {
  const letter = TEAM_LETTERS[index]
  const full = team.players.length >= MAX_PLAYERS
  const setPlayers = (players: Candidate[]) => onChange({ ...team, players })
  const move = (from: number, to: number) => {
    if (to < 0 || to >= team.players.length) return
    const next = [...team.players]
    ;[next[from], next[to]] = [next[to], next[from]]
    setPlayers(next)
  }
  // Több színes tag: a fejléc a tagok színeiből gradiens (a csapat tényleges színe egyetlen szín marad)
  const memberColors = team.players.map((p) => p.color).filter((c): c is string => !!c)
  const headerBg = memberColors.length > 1 ? `linear-gradient(90deg, ${memberColors.join(', ')})` : team.color

  return (
    <article className="mt-box overflow-hidden bg-card">
      <header className="mt-dots flex items-center gap-3 border-b-[3px] border-[var(--mt-ink)] p-4" style={{ background: headerBg }}>
        <span className="grid size-11 shrink-0 -rotate-3 place-items-center rounded-md border-[3px] border-[var(--mt-ink)] bg-[var(--mt-ink)] text-lg font-black text-white">{letter}</span>
        <input
          value={team.name}
          onChange={(e) => onChange({ ...team, name: e.target.value })}
          maxLength={30}
          aria-label={`Team ${letter} name`}
          placeholder={`Team ${index + 1}`}
          className="h-12 min-w-0 flex-1 rounded-md border-[3px] border-[var(--mt-ink)] bg-card px-4 text-lg font-black uppercase text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
        />
        <span className="grid size-12 shrink-0 place-items-center rounded-md border-[3px] border-[var(--mt-ink)] bg-card text-foreground" title="Team icon">
          <SquadIcon icon={team.icon as never} className="size-6" />
        </span>
      </header>

      <div className="space-y-6 p-5">
        <div>
          <Label>Colour</Label>
          <ColorPicker label={`Team ${letter} colour`} value={team.color} taken={taken} onChange={(color) => onChange({ ...team, color })} />
        </div>

        <div>
          <Label>Icon</Label>
          <div role="radiogroup" aria-label={`Team ${letter} icon`} className="flex flex-wrap gap-2">
            {SQUAD_ICONS.map((i) => (
              <button key={i} type="button" role="radio" aria-checked={team.icon === i} aria-label={i} onClick={() => onChange({ ...team, icon: i })}
                className={cn('grid size-10 place-items-center rounded-md border-2 border-[var(--mt-ink)] transition-colors', team.icon === i ? 'bg-[var(--mt-ink)] text-white' : 'bg-card hover:bg-muted')}>
                <SquadIcon icon={i} className="size-5" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label right={<span className="font-mono text-xs font-black text-muted-foreground">{team.players.length}/{MAX_PLAYERS}</span>}>Throwing order</Label>
          {team.players.length === 0 ? (
            <div className="mt-hatch grid h-24 place-items-center rounded-md border-[3px] border-dashed border-foreground/30 text-sm font-black uppercase">No players yet</div>
          ) : (
            <ul className="space-y-2.5">
              {team.players.map((p, n) => (
                <li key={p.key} className="flex items-center gap-2.5 rounded-md border-2 border-[var(--mt-ink)] bg-background/50 px-3 py-2">
                  <span className="w-8 shrink-0 text-base font-black">{letter}{n + 1}</span>
                  <PlayerAvatar name={p.name} image={p.image} guest={p.isGuest} size={36} />
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <span className="w-full truncate text-base font-bold leading-tight">{p.name}</span>
                    {!p.isGuest && <EloBadge elo={p.elo} />}
                  </span>
                  <button type="button" onClick={() => move(n, n - 1)} disabled={n === 0} aria-label={`Move ${p.name} up`} className={iconBtn}><ArrowUp className="size-4" strokeWidth={3} /></button>
                  <button type="button" onClick={() => move(n, n + 1)} disabled={n === team.players.length - 1} aria-label={`Move ${p.name} down`} className={iconBtn}><ArrowDown className="size-4" strokeWidth={3} /></button>
                  <button type="button" onClick={() => setPlayers(team.players.filter((x) => x.key !== p.key))} aria-label={`Remove ${p.name}`} className={iconBtn}><X className="size-4" strokeWidth={3} /></button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            {onImport && (
              <button type="button" onClick={onImport} disabled={full} className={cn(action, 'bg-card text-foreground')}>
                <Download className="size-4" strokeWidth={3} /> Import squad
              </button>
            )}
            <button type="button" onClick={onAdd} disabled={full} className={cn(action, 'bg-[#2DD4BF] text-[#1F2937]')}>
              <UserPlus className="size-4" strokeWidth={3} /> Add player
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}