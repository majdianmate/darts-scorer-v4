import { cn } from '#/lib/utils'

export interface SegOption<T> { value: T; label: string; soon?: boolean }

export function Segmented<T extends string | number>({ value, options, onChange, label, small = false, disabled = false }: {
  value: T; options: SegOption<T>[]; onChange: (v: T) => void; label: string; small?: boolean; disabled?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={label} aria-disabled={disabled} className={cn('mt-box-sm inline-flex max-w-full flex-wrap overflow-hidden bg-card', disabled && 'opacity-50')}>
      {options.map((o, i) => {
        const on = value === o.value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={o.soon || disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex items-center font-black uppercase transition-colors',
              small ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm',
              i > 0 && 'border-l-2 border-[var(--mt-ink)]',
              on ? 'bg-[var(--mt-ink)] text-white' : 'bg-card text-foreground hover:bg-muted',
              (o.soon || disabled) && 'cursor-not-allowed',
              o.soon && 'mt-hatch text-muted-foreground hover:bg-card',
            )}
          >
            {o.label}
            {o.soon && <span className="ml-2 border-2 border-[var(--mt-ink)] bg-warning px-1.5 py-0.5 font-mono text-[9px] font-black text-[#1F2937]">SOON</span>}
          </button>
        )
      })}
    </div>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="inline-flex items-center gap-3">
      <span className={cn('relative h-8 w-14 rounded-full border-[3px] border-[var(--mt-ink)] transition-colors', checked ? 'bg-[#2DD4BF]' : 'bg-card')}>
        <span className={cn('absolute top-1/2 size-5 -translate-y-1/2 rounded-full border-2 border-[var(--mt-ink)] bg-[var(--mt-ink)] transition-all', checked ? 'left-[27px]' : 'left-[3px]')} />
      </span>
      <span className="text-sm font-black uppercase">{checked ? 'On' : 'Off'}</span>
    </button>
  )
}

export function Stepper({ value, min, max, step = 1, onChange, label }: {
  value: number; min: number; max: number; step?: number; onChange: (v: number) => void; label: string
}) {
  const btn = 'grid size-10 place-items-center bg-card text-xl font-black hover:bg-muted disabled:opacity-40'
  return (
    <div role="group" aria-label={label} className="mt-box-sm inline-flex items-center overflow-hidden bg-card">
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} aria-label="Less">−</button>
      <span className="grid h-10 w-12 place-items-center border-x-2 border-[var(--mt-ink)] text-base font-black">{value}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} aria-label="More">+</button>
    </div>
  )
}