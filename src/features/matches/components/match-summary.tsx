import { AlertTriangle, ArrowRight, Check } from 'lucide-react'
import { TEAM_LETTERS, type MatchSettings, type TeamDraft } from '../lib/new-match-state'
import { PlayerAvatar } from './player-avatar'

const OUT = { DOUBLE: 'Double out', STRAIGHT: 'Straight out', MASTER: 'Master out' } as const
const STARTER = { RANDOM: 'Random', BULL_OFF: 'Bull-off' } as const

export const formatLine = (s: MatchSettings) => {
  const rule = s.format === 'FIRST_TO' ? 'First to' : 'Best of'
  return s.sets ? `First to ${s.setsToWin} sets · ${rule.toLowerCase()} ${s.legs} legs` : `${rule} ${s.legs} legs`
}

interface Props { settings: MatchSettings; teams: TeamDraft[]; issues: string[]; pending: boolean; onStart: () => void }

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border-2 border-foreground/15 bg-background/60 p-3">
      <p className="font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-extrabold leading-snug">{value}</p>
    </div>
  )
}

export function MatchSummary({ settings: s, teams, issues, pending, onStart }: Props) {
  const starter = s.starter === 'PICK' ? teams[Math.min(s.startingTeam, teams.length - 1)]?.name.trim() || 'Picked' : STARTER[s.starter]
  const ready = issues.length === 0

  return (
    <aside className="mt-box bg-card lg:sticky lg:top-4">
      <header className="border-b-[3px] border-[var(--mt-ink)] bg-[var(--mt-ink)] px-5 py-4">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white">Match summary</h2>
      </header>
      <div className="space-y-5 p-5">
        <div className="grid grid-cols-2 gap-3">
          <Tile label="Game" value={String(s.startingScore)} />
          <Tile label="In / Out" value={`${s.inMode === 'DOUBLE' ? 'Double' : 'Straight'} in · ${OUT[s.outMode]}`} />
          <Tile label="Format" value={formatLine(s)} />
          <Tile label="Starter" value={starter} />
        </div>

        <ul className="space-y-3">
          {teams.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3 rounded-md border-2 border-[var(--mt-ink)] px-3 py-2.5" style={{ background: `${t.color}40` }}>
              <span className="size-5 shrink-0 rounded-sm border-2 border-[var(--mt-ink)]" style={{ background: t.color }} />
              <span className="min-w-0 flex-1 truncate text-base font-black uppercase">{t.name.trim() || `Team ${TEAM_LETTERS[i]}`}</span>
              <span className="flex shrink-0">
                {t.players.map((p) => (
                  <PlayerAvatar key={p.key} name={p.name} image={p.image} guest={p.isGuest} size={30} className="-ml-2 first:ml-0" />
                ))}
              </span>
            </li>
          ))}
        </ul>

        {ready ? (
          <p className="flex items-center gap-2 rounded-md border-2 border-[var(--mt-ink)] bg-[#2DD4BF]/25 px-4 py-3 text-sm font-black uppercase">
            <Check className="size-4" strokeWidth={4} /> Ready to throw
          </p>
        ) : (
          <div className="rounded-md border-2 border-[var(--mt-ink)] bg-warning/15 px-4 py-3">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
              <AlertTriangle className="size-4" strokeWidth={3} /> Still missing
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-bold">
              {issues.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </div>
        )}

        <button type="button" onClick={onStart} disabled={!ready || pending}
          className="mt-box mt-press flex w-full items-center justify-center gap-3 bg-warning py-4 text-2xl font-black uppercase text-[#1F2937]">
          {pending ? 'Creating…' : 'Start match'} <ArrowRight className="size-6" strokeWidth={3} />
        </button>
      </div>
    </aside>
  )
}