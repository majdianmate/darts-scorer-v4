import { Check } from 'lucide-react'
import { cn } from '#/lib/utils'
import { onColor } from '#/features/clubs/lib/colors'
import { TEAM_COLORS } from '../lib/new-match-state'

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

interface Props { value: string; onChange: (c: string) => void; /** A többi csapat színei: ezek nem választhatók. */ taken: string[]; label: string }

export function ColorPicker({ value, onChange, taken, label }: Props) {
  const custom = !TEAM_COLORS.some((c) => same(c, value))
  const base = 'relative grid size-11 place-items-center rounded-md border-[3px] border-[var(--mt-ink)] transition'
  const raised = '-translate-x-px -translate-y-px shadow-[3px_3px_0_var(--mt-ink)]'

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
      {TEAM_COLORS.map((c) => {
        const on = same(c, value)
        const used = !on && taken.some((t) => same(t, c))
        return (
          <button key={c} type="button" role="radio" aria-checked={on} aria-label={c} disabled={used} onClick={() => onChange(c)}
            className={cn(base, on ? raised : 'hover:-translate-y-0.5', used && 'cursor-not-allowed opacity-35 hover:translate-y-0')}
            style={{ background: c, color: onColor(c) }}>
            {on && <Check className="size-5" strokeWidth={4} />}
          </button>
        )
      })}
      <label title="Custom colour" className={cn(base, 'cursor-pointer overflow-hidden', custom ? raised : 'hover:-translate-y-0.5')}
        style={{ background: custom ? value : 'conic-gradient(#f43f5e, #f59e0b, #84cc16, #2dd4bf, #38bdf8, #a855f7, #f43f5e)', color: custom ? onColor(value) : '#1F2937' }}>
        {custom ? <Check className="size-5" strokeWidth={4} /> : <span className="text-lg font-black">+</span>}
        <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label="Custom colour" className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </label>
    </div>
  )
}