import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '#/lib/utils'
import { MULTS, type Mult } from '../lib/visit-input'

interface Props {
  value: string
  mult: Mult
  active: boolean
  problem: boolean
  label: string
  /** Kis matrica az alján (pl. "Off target"). */
  tag?: string
  inputRef: (el: HTMLInputElement | null) => void
  onValue: (v: string) => void
  onMult: (m: Mult) => void
  onFocus: () => void
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
}

const cap = 'grid place-items-center rounded border-2 border-[var(--mt-ink)] font-black shadow-[2px_2px_0_var(--mt-ink)]'

/** Egy nyíl: érték + a jobb oldalon az S / D / T jelölő (kattintásra lenyíló menüvel). */
export function DartSegment({ value, mult, active, problem, label, tag, inputRef, onValue, onMult, onFocus, onKeyDown }: Props) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', down)
    return () => document.removeEventListener('pointerdown', down)
  }, [open])

  return (
    <div ref={box} className="relative min-w-0">
      <div
        className={cn(
          'relative rounded-md border-2 transition-shadow',
          problem ? 'border-red-500 bg-red-500/10' : 'border-[var(--mt-ink)] bg-card',
          active && (problem ? 'ring-4 ring-red-500/40' : 'ring-4 ring-[#2DD4BF]'),
        )}
      >
        <input
          ref={inputRef}
          value={value}
          inputMode="numeric"
          maxLength={2}
          autoComplete="off"
          placeholder="–"
          aria-label={label}
          aria-invalid={problem}
          onChange={(e) => onValue(e.target.value)}
          onFocus={(e) => { onFocus(); e.target.select() }}
          onKeyDown={onKeyDown}
          className="h-16 w-full bg-transparent pl-4 pr-14 text-3xl font-black tabular-nums text-foreground outline-none placeholder:text-muted-foreground/40"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label={`${label} multiplier`}
          onClick={() => setOpen((o) => !o)}
          className={cn(cap, 'absolute right-2 top-1/2 size-9 -translate-y-1/2 text-sm', active ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground')}
        >
          {mult}
        </button>
      </div>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 flex gap-2 rounded-md border-2 border-[var(--mt-ink)] bg-card p-2 shadow-[3px_3px_0_var(--mt-ink)]">
          {MULTS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { onMult(m); setOpen(false) }}
              className={cn(cap, 'size-9 text-sm', m === mult ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground')}
            >
              {m}
            </button>
          ))}
        </div>
      )}

      {tag && (
        <span className="pointer-events-none absolute -bottom-2.5 left-2 border border-[var(--mt-ink)] bg-warning px-1.5 font-mono text-[9px] font-black uppercase text-[#1F2937]">{tag}</span>
      )}
    </div>
  )
}