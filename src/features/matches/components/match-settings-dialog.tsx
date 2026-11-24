import { useState } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { Modal } from '#/features/clubs/components/sheet'
import { useUpdateMatchSettings } from '../hooks/use-update-match-settings'
import { x01Config } from '../lib/match-view'
import {
  TEAM_COLORS,
  TEAM_LETTERS,
  type MatchSettings,
} from '../lib/new-match-state'
import type { MatchDetail } from '../types/match.types'
import { GameSettings } from './game-settings'
import { SQUAD_ICONS } from '#/features/clubs/lib/squad-icons'
import { SquadGlyph } from '#/features/clubs/components/squad-glyph'

interface TeamStyle {
  id: string
  name: string
  color: string
  icon: string | null
}

function TeamEditor({
  index,
  team,
  taken,
  onChange,
}: {
  index: number
  team: TeamStyle
  taken: string[]
  onChange: (t: TeamStyle) => void
}) {
  const takenSet = new Set(taken.map((c) => c.toLowerCase()))
  return (
    <div className="mt-box-sm space-y-4 bg-card p-4">
      <div className="flex items-center gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center border-2 border-[var(--mt-ink)] text-lg font-black text-[#1F2937]"
          style={{ background: team.color }}
        >
          {TEAM_LETTERS[index] ?? ''}
        </span>
        <input
          value={team.name}
          maxLength={24}
          onChange={(e) => onChange({ ...team, name: e.target.value })}
          aria-label={`Team ${TEAM_LETTERS[index] ?? ''} name`}
          className="min-w-0 flex-1 rounded-md border-2 border-[var(--mt-ink)] bg-background px-3 py-2 text-lg font-black uppercase text-foreground outline-none"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {TEAM_COLORS.map((c) => {
          const disabled = takenSet.has(c.toLowerCase())
          const active = team.color.toLowerCase() === c.toLowerCase()
          return (
            <button
              key={c}
              type="button"
              disabled={disabled}
              aria-label={c}
              aria-pressed={active}
              onClick={() => onChange({ ...team, color: c })}
              className={cn(
                'size-8 rounded-sm border-2 border-[var(--mt-ink)]',
                active &&
                  'ring-2 ring-foreground ring-offset-2 ring-offset-card',
                disabled && 'cursor-not-allowed opacity-25',
              )}
              style={{ background: c }}
            />
          )
        })}
        <label className="ml-1 flex items-center gap-2 text-xs font-black uppercase text-muted-foreground">
          Custom
          <input
            type="color"
            value={team.color}
            onChange={(e) =>
              onChange({ ...team, color: e.target.value.toUpperCase() })
            }
            className="size-8 cursor-pointer rounded-sm border-2 border-[var(--mt-ink)] bg-transparent p-0"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {SQUAD_ICONS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={key}
            aria-pressed={team.icon === key}
            onClick={() => onChange({ ...team, icon: key })}
            className={cn(
              'grid size-10 place-items-center rounded-md border-2 border-[var(--mt-ink)]',
              team.icon === key
                ? 'bg-[var(--mt-ink)] text-white'
                : 'bg-card text-foreground',
            )}
          >
            <SquadGlyph icon={key} className="size-5" />{' '}
          </button>
        ))}
      </div>
    </div>
  )
}

interface Props {
  open: boolean
  onClose: () => void
  match: MatchDetail
}

export function MatchSettingsDialog({ open, onClose, match }: Props) {
  return (
    <Modal open={open} onClose={onClose} label="Match settings">
      {open && <Content match={match} onClose={onClose} />}
    </Modal>
  )
}

function Content({
  match,
  onClose,
}: {
  match: MatchDetail
  onClose: () => void
}) {
  const cfg = x01Config(match.gameConfig)
  const hasTurns = match.turns.length > 0
  const update = useUpdateMatchSettings()

  const [settings, setSettings] = useState<MatchSettings>(() => ({
    startingScore: cfg.startingScore as MatchSettings['startingScore'],
    inMode: cfg.inMode,
    outMode: cfg.outMode,
    format: match.matchFormat,
    legs: match.numberOfLegs,
    sets: match.setsToWin != null,
    setsToWin: match.setsToWin ?? 3,
    starter: match.starterMode,
    startingTeam: 0,
    askCheckout: cfg.askCheckout,
    celebrate: cfg.celebrate,
  }))
  const [teams, setTeams] = useState<TeamStyle[]>(() =>
    match.teams.map((t) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      icon: t.icon,
    })),
  )

  const colors = teams.map((t) => t.color.toLowerCase())
  const issue = teams.some((t) => !t.name.trim())
    ? 'Every team needs a name'
    : new Set(colors).size !== colors.length
      ? 'Teams need different colours'
      : null

  const save = () => {
    if (issue || update.isPending) return
    update.mutate(
      {
        matchId: match.id,
        startingScore: settings.startingScore,
        inMode: settings.inMode,
        outMode: settings.outMode,
        format: settings.format,
        legs: settings.legs,
        setsToWin: settings.sets ? settings.setsToWin : null,
        askCheckout: settings.askCheckout ?? true,
        celebrate: settings.celebrate ?? true,
        teams: teams.map((t) => ({
          id: t.id,
          name: t.name.trim(),
          color: t.color,
          icon: t.icon,
        })),
      },
      {
        onSuccess: () => {
          toast.success('Match updated')
          onClose()
        },
      },
    )
  }

  return (
    <div className="max-h-[85vh] overflow-y-auto bg-card text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b-[3px] border-[var(--mt-ink)] bg-primary px-5 py-4">
        <h2 className="text-3xl font-black uppercase tracking-tight text-primary-foreground">
          Match settings
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="mt-box-sm mt-press grid size-11 place-items-center bg-card text-foreground"
        >
          <X className="size-5" strokeWidth={3} />
        </button>
      </header>

      <div className="space-y-6 p-5">
        <GameSettings
          settings={settings}
          onChange={setSettings}
          teamNames={teams.map((t) => t.name)}
          showStarter={false}
          lockStart={hasTurns}
        />

        <section className="space-y-4">
          <h3 className="text-2xl font-black uppercase tracking-tight">
            Teams
          </h3>
          {teams.map((t, i) => (
            <TeamEditor
              key={t.id}
              index={i}
              team={t}
              taken={teams.filter((_, k) => k !== i).map((x) => x.color)}
              onChange={(next) =>
                setTeams((ts) => ts.map((x, k) => (k === i ? next : x)))
              }
            />
          ))}
        </section>

        {update.error && <FormAlert message={update.error.message} />}
      </div>

      <footer className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t-[3px] border-[var(--mt-ink)] bg-card px-5 py-4">
        {issue && (
          <p className="mr-auto text-sm font-black uppercase text-warning">
            {issue}
          </p>
        )}
        <button
          type="button"
          onClick={onClose}
          className="mt-box-sm mt-press bg-card px-5 py-3 font-black uppercase text-foreground"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!!issue || update.isPending}
          className="mt-box-sm mt-press bg-[#2DD4BF] px-6 py-3 font-black uppercase text-[#1F2937]"
        >
          {update.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </footer>
    </div>
  )
}