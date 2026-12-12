import { useState } from 'react'
import { toast } from 'sonner'
import { SQUAD_ICONS, SquadIcon } from '#/features/clubs/components/squad-icon'
import { cn } from '#/lib/utils'
import { useUpdateMatchSettings } from '../hooks/use-update-match-settings'
import { DEFAULT_SETTINGS, type NewMatchSettings } from '../lib/new-match-state'
import type { MatchView } from '../lib/match-view'
import { MAX_TEAM_NAME, TEAM_LETTERS } from '../lib/teams'
import type { UpdateMatchInput } from '../schemas/update-match.schema'
import { ColorPicker } from './color-picker'
import { Dialog } from './dialog'
import { GameSettings } from './game-settings'

interface TeamStyle {
  id: string
  name: string
  color: string
  icon: string | null
}

/** Egy csapat kinézete: név, szín, ikon (a játékosok nem változnak). */
function TeamStyleEditor({ index, team, taken, onChange }: { index: number; team: TeamStyle; taken: string[]; onChange: (t: TeamStyle) => void }) {
  const letter = TEAM_LETTERS[index] ?? ''
  return (
    <div className="mt-box-sm space-y-4 bg-card p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center border-2 border-[var(--mt-ink)] text-lg font-black text-[#1F2937]" style={{ background: team.color }}>
          {letter}
        </span>
        <input
          value={team.name}
          maxLength={MAX_TEAM_NAME}
          onChange={(e) => onChange({ ...team, name: e.target.value })}
          aria-label={`Team ${letter} name`}
          className="min-w-0 flex-1 rounded-md border-2 border-[var(--mt-ink)] bg-background px-3 py-2 text-lg font-black uppercase text-foreground outline-none"
        />
      </div>
      <ColorPicker label={`Team ${letter} colour`} value={team.color} taken={taken} onChange={(color) => onChange({ ...team, color })} />
      <div role="radiogroup" aria-label={`Team ${letter} icon`} className="flex flex-wrap gap-2">
        {SQUAD_ICONS.map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={team.icon === i}
            aria-label={i}
            onClick={() => onChange({ ...team, icon: i })}
            className={cn('grid size-10 place-items-center rounded-md border-2 border-[var(--mt-ink)] transition-colors', team.icon === i ? 'bg-[var(--mt-ink)] text-white' : 'bg-card hover:bg-muted')}
          >
            <SquadIcon icon={i} className="size-5" />
          </button>
        ))}
      </div>
    </div>
  )
}

interface Props {
  match: MatchView
  onClose: () => void
}

/**
 * A futó meccs beállításai: ugyanaz a regiszter-alapú lap, mint az új meccsnél, de a zárolt sorok (pl. kezdőpont az első kör után,
 * mód, kezdő csapat) nem módosíthatók; alatta a csapatok neve, színe és ikonja. A játékosok és a körök nem változnak.
 */
export function MatchSettingsDialog({ match: m, onClose }: Props) {
  const update = useUpdateMatchSettings(m.id)
  const phase = m.version > 0 ? 'started' : 'idle'

  const [settings, setSettings] = useState<NewMatchSettings>(() => ({
    mode: m.mode,
    configs: { ...DEFAULT_SETTINGS.configs, [m.mode]: m.game },
    match: m.matchSettings,
  }))
  const [teams, setTeams] = useState<TeamStyle[]>(() => m.teams.map((t) => ({ id: t.id, name: t.name, color: t.color, icon: t.icon })))

  const issue = teams.some((t) => !t.name.trim())
    ? 'Every team needs a name'
    : new Set(teams.map((t) => t.color.toLowerCase())).size !== teams.length
      ? 'Teams need different colours'
      : null

  const save = () => {
    if (issue || update.isPending) return
    const input: UpdateMatchInput = {
      matchId: m.id,
      match: settings.match,
      game: { mode: settings.mode, config: settings.configs[settings.mode] } as UpdateMatchInput['game'],
      teams: teams.map((t) => ({ id: t.id, name: t.name.trim(), color: t.color, icon: t.icon })),
    }
    update.mutate(input, {
      onSuccess: () => {
        toast.success('Match updated')
        onClose()
      },
    })
  }

  return (
    <Dialog title="Match settings" onClose={onClose}>
      <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
        <GameSettings settings={settings} onChange={setSettings} teamNames={teams.map((t) => t.name)} phase={phase} />

        <section className="space-y-4">
          <h3 className="text-2xl font-black uppercase tracking-tight">Teams</h3>
          {teams.map((t, i) => (
            <TeamStyleEditor
              key={t.id}
              index={i}
              team={t}
              taken={teams.filter((_, k) => k !== i).map((x) => x.color)}
              onChange={(next) => setTeams((ts) => ts.map((x, k) => (k === i ? next : x)))}
            />
          ))}
        </section>

        {update.error && <p role="alert" className="text-sm font-black uppercase text-warning">{update.error.message}</p>}
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t-[3px] border-[var(--mt-ink)] bg-card px-5 py-4">
        {issue && <p className="mr-auto text-sm font-black uppercase text-warning">{issue}</p>}
        <button type="button" onClick={onClose} className="mt-box-sm mt-press bg-card px-5 py-3 font-black uppercase text-foreground">Cancel</button>
        <button type="button" onClick={save} disabled={!!issue || update.isPending} className="mt-box-sm mt-press bg-primary px-6 py-3 font-black uppercase text-primary-foreground">
          {update.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </footer>
    </Dialog>
  )
}

