import { Crown, Shield, Target, Zap } from 'lucide-react'
import { cn } from '#/lib/utils'
import { TEAM_COLORS, TEAM_LETTERS } from '../lib/new-match-state'

export interface TeamStyle { id: string; name: string; color: string; icon: string | null }

const ICONS = [
  { key: 'dart', Icon: Target },
  { key: 'shield', Icon: Shield },
  { key: 'bolt', Icon: Zap },
  { key: 'crown', Icon: Crown },
] as const

interface Props {
  index: number
  team: TeamStyle
  /** A többi csapat színei (ezek nem választhatók). */
  taken: string[]
  onChange: (team: TeamStyle) => void
}

/** Egy csapat kinézetének szerkesztése meccs közben: név, szín, ikon (a játékosok nem módosíthatók). */
export function TeamStyleEditor({ index, team, taken, onChange }: Props) {
  const takenSet = new Set(taken.map((c) => c.toLowerCase()))

  return (
    <div className="mt-box-sm space-y-4 bg-card p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center border-2 border-[var(--mt-ink)] text-lg font-black text-[#1F2937]" style={{ background: team.color }}>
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
              className={cn('size-8 rounded-sm border-2 border-[var(--mt-ink)]', active && 'ring-2 ring-foreground ring-offset-2 ring-offset-card', disabled && 'cursor-not-allowed opacity-25')}
              style={{ background: c }}
            />
          )
        })}
        <label className="ml-1 flex items-center gap-2 text-xs font-black uppercase text-muted-foreground">
          Custom
          <input type="color" value={team.color} onChange={(e) => onChange({ ...team, color: e.target.value.toUpperCase() })} className="size-8 cursor-pointer rounded-sm border-2 border-[var(--mt-ink)] bg-transparent p-0" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ICONS.map(({ key, Icon }) => (
          <button
            key={key}
            type="button"
            aria-label={key}
            aria-pressed={team.icon === key}
            onClick={() => onChange({ ...team, icon: key })}
            className={cn('grid size-10 place-items-center rounded-md border-2 border-[var(--mt-ink)]', team.icon === key ? 'bg-[var(--mt-ink)] text-white' : 'bg-card text-foreground')}
          >
            <Icon className="size-5" strokeWidth={3} />
          </button>
        ))}
      </div>
    </div>
  )
}