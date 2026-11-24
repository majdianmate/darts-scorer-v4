import { cn } from '#/lib/utils'
import { SQUAD_ICONS, SquadIcon } from '#/features/clubs/components/squad-icon'

export function IconPicker({ value, onChange, label }: { value: string | null; onChange: (icon: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {SQUAD_ICONS.map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={i} onClick={() => onChange(i)}
          className={cn('grid size-10 place-items-center rounded-md border-2 border-[var(--mt-ink)] transition-colors', value === i ? 'bg-[var(--mt-ink)] text-white' : 'bg-card hover:bg-muted')}>
          <SquadIcon icon={i} className="size-5" />
        </button>
      ))}
    </div>
  )
}