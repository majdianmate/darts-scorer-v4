import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, Download, RotateCcw, UserPlus, X } from 'lucide-react'
import { SQUAD_ICONS, SquadIcon } from '#/features/clubs/components/squad-icon'
import { cn } from '#/lib/utils'
import { MAX_PLAYERS, MAX_TEAM_NAME, memberColors, membersOf, TEAM_LETTERS, teamBackground, teamElo, type Candidate, type Lookup, type TeamDraft } from '../lib/teams'
import { ColorPicker } from './color-picker'
import { EloBadge } from './elo-badge'
import { PlayerAvatar } from './player-avatar'

interface Props {
  index: number
  team: TeamDraft
  byKey: Lookup
  /** A többi csapat színei. */
  taken: string[]
  onChange: (team: TeamDraft) => void
  /** A játékosok sorrendjének / összetételének változása (a név és a szín újraszámolásához). */
  onPlayers: (players: string[]) => void
  /** A név / szín visszaállítása automatikusra. */
  onAuto: (what: 'name' | 'color') => void
  onAdd: () => void
  /** Csak klub-meccsnél van squad-import. */
  onImport?: () => void
}

const Label = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="mb-2.5 flex items-baseline justify-between gap-3">
    <p className="text-xs font-black uppercase tracking-wider">{children}</p>
    {right}
  </div>
)

const iconBtn = 'grid size-8 shrink-0 place-items-center rounded-md border-2 border-[var(--mt-ink)] bg-card hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-card'
const action = 'mt-box-sm mt-press inline-flex items-center gap-2 px-5 py-3 text-sm font-black uppercase'
const autoBtn = 'inline-flex items-center gap-1 text-[11px] font-black uppercase underline underline-offset-2'

/** Egy csapat: név, szín, ikon és a játékosok (a sorrend a dobási sorrend). */
export function TeamCard({ index, team, byKey, taken, onChange, onPlayers, onAuto, onAdd, onImport }: Props) {
  const letter = TEAM_LETTERS[index]
  const full = team.players.length >= MAX_PLAYERS
  const members = membersOf(team, byKey)
  const move = (from: number, to: number) => {
    if (to < 0 || to >= team.players.length) return
    const next = [...team.players]
    const a = next[from]
    const b = next[to]
    if (a === undefined || b === undefined) return
    next[from] = b
    next[to] = a
    onPlayers(next)
  }
  const hasPlayerColors = memberColors(team, byKey).length > 0

  return (
    <article className="mt-box overflow-hidden bg-card">
      <header className="mt-dots flex items-center gap-3 border-b-[3px] border-[var(--mt-ink)] p-4" style={{ background: teamBackground(team, byKey) }}>
        <span className="grid size-11 shrink-0 -rotate-3 place-items-center rounded-md border-[3px] border-[var(--mt-ink)] bg-[var(--mt-ink)] text-lg font-black text-white">{letter}</span>
        <input
          value={team.name}
          onChange={(e) => onChange({ ...team, name: e.target.value, autoName: false })}
          maxLength={MAX_TEAM_NAME}
          aria-label={`Team ${letter} name`}
          placeholder={`Team ${index + 1}`}
          className="h-12 min-w-0 flex-1 rounded-md border-[3px] border-[var(--mt-ink)] bg-card px-4 text-lg font-black uppercase text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
        />
        <span className="grid size-12 shrink-0 place-items-center rounded-md border-[3px] border-[var(--mt-ink)] bg-card text-foreground" title="Team icon">
          <SquadIcon icon={team.icon} className="size-6" />
        </span>
      </header>

      <div className="space-y-6 p-5">
        <div>
          <Label
            right={
              !team.autoName && members.length > 0 ? (
                <button type="button" onClick={() => onAuto('name')} className={autoBtn}><RotateCcw className="size-3" strokeWidth={3} /> Name from players</button>
              ) : undefined
            }
          >
            Name
          </Label>
          <p className="text-sm font-medium text-muted-foreground">{team.autoName ? 'Built from the players’ names — type in the header to change it.' : 'Custom name.'}</p>
        </div>

        <div>
          <Label
            right={
              !team.autoColor && hasPlayerColors ? (
                <button type="button" onClick={() => onAuto('color')} className={autoBtn}><RotateCcw className="size-3" strokeWidth={3} /> Use player colours</button>
              ) : undefined
            }
          >
            Colour
          </Label>
          <ColorPicker label={`Team ${letter} colour`} value={team.color} taken={taken} onChange={(color) => onChange({ ...team, color, autoColor: false })} />
          {team.autoColor && hasPlayerColors && (
            <p className="mt-2 text-sm font-medium text-muted-foreground">
              {memberColors(team, byKey).length > 1 ? 'A blend of the players’ own colours.' : 'The player’s own colour.'} Pick one to override.
            </p>
          )}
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
          <Label
            right={
              <span className="flex items-center gap-3 font-mono text-xs font-black text-muted-foreground">
                {teamElo(members) !== null && <span title="Average ELO of the registered players">Ø ELO {teamElo(members)}</span>}
                <span>{team.players.length}/{MAX_PLAYERS}</span>
              </span>
            }
          >
            Throwing order
          </Label>
          {members.length === 0 ? (
            <div className="mt-hatch grid h-24 place-items-center rounded-md border-[3px] border-dashed border-foreground/30 text-sm font-black uppercase">No players yet</div>
          ) : (
            <ul className="space-y-2.5">
              {members.map((p: Candidate, n) => (
                <li key={p.key} className="flex items-center gap-2.5 rounded-md border-2 border-[var(--mt-ink)] bg-background/50 px-3 py-2">
                  <span className="w-8 shrink-0 text-base font-black">{letter}{n + 1}</span>
                  <PlayerAvatar name={p.name} image={p.image} userId={p.userId} guest={p.isGuest} size={36} />
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
                    <span className="flex w-full items-center gap-2">
                      <span className="truncate text-base font-bold leading-tight">{p.name}</span>
                      {p.color && <span title="Player colour" className="size-3.5 shrink-0 rounded-sm border-2 border-[var(--mt-ink)]" style={{ background: p.color }} />}
                    </span>
                    {!p.isGuest && <EloBadge elo={p.elo} />}
                  </span>
                  <button type="button" onClick={() => move(n, n - 1)} disabled={n === 0} aria-label={`Move ${p.name} up`} className={iconBtn}><ArrowUp className="size-4" strokeWidth={3} /></button>
                  <button type="button" onClick={() => move(n, n + 1)} disabled={n === members.length - 1} aria-label={`Move ${p.name} down`} className={iconBtn}><ArrowDown className="size-4" strokeWidth={3} /></button>
                  <button type="button" onClick={() => onPlayers(team.players.filter((k) => k !== p.key))} aria-label={`Remove ${p.name}`} className={iconBtn}><X className="size-4" strokeWidth={3} /></button>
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
            <button type="button" onClick={onAdd} disabled={full} className={cn(action, 'bg-primary text-primary-foreground')}>
              <UserPlus className="size-4" strokeWidth={3} /> Add player
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
