import { Monitor, Moon, Sun } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { ThemeMode } from './use-theme-mode'

const OPTIONS: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

interface ThemeSwitchProps {
  mode: ThemeMode
  onChange: (m: ThemeMode) => void
  collapsed: boolean
}

export function ThemeSwitch({ mode, onChange, collapsed }: ThemeSwitchProps) {
  // Összecsukva egyetlen gomb, ami körbe lépked a három mód között.
  if (collapsed) {
    const i = OPTIONS.findIndex((o) => o.value === mode)
    const next = OPTIONS[(i + 1) % OPTIONS.length]
    const Icon = OPTIONS[i].icon
    return (
      <button type="button" aria-label={`Theme: ${mode}. Switch to ${next.label}`} onClick={() => onChange(next.value)}
        className="sb-focus sb-icon-wiggle sb-press-sm mx-auto grid size-11 place-items-center border-[3px] border-[var(--sb-ink)] bg-primary text-primary-foreground">
        <Icon className="sb-wiggle-target size-[18px]" strokeWidth={2.5} />
      </button>
    )
  }

  const idx = OPTIONS.findIndex((o) => o.value === mode)
  return (
    <div role="radiogroup" aria-label="Theme" className="relative grid grid-cols-3 border-[3px] border-[var(--sb-ink)] bg-background p-1">
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] border-[3px] border-[var(--sb-ink)] bg-primary shadow-[var(--sb-hard-xs)] transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
        style={{ transform: `translateX(${idx * 100}%)` }}
      />
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" role="radio" aria-checked={mode === value} onClick={() => onChange(value)}
          className={cn('sb-focus sb-icon-wiggle sb-label relative z-10 flex items-center justify-center gap-1.5 py-2 text-[10px] tracking-[0.14em]', mode === value && 'text-primary-foreground')}>
          <Icon className="sb-wiggle-target size-3.5" strokeWidth={2.5} /> {label}
        </button>
      ))}
    </div>
  )
}
