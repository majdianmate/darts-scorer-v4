import { Check } from 'lucide-react'
import { useThemeMode, type ThemeMode } from '#/components/Sidebar/use-theme-mode'
import { cn } from '#/lib/utils'
import { Panel } from './layout'
import { useReduceMotion } from './use-reduce-motion'

/** Kis "képernyőkép" az adott témáról. */
function Body({ dark }: { dark: boolean }) {
  const ink = dark ? '#F5F5F5' : '#1F2937'
  return (
    <span className="absolute inset-0 block" style={{ background: dark ? '#1F2937' : '#F5F5F5' }}>
      <span className="absolute left-2 top-2 block h-[70%] w-[22%] border-2" style={{ borderColor: ink }}>
        <span className="mx-1 mt-1 block h-1 bg-[#2DD4BF]" /><span className="mx-1 mt-1 block h-1 bg-[#9ca3af]" /><span className="mx-1 mt-1 block h-1 bg-[#9ca3af]" />
      </span>
      <span className="absolute left-[32%] right-2 top-2 block h-2" style={{ background: ink }} />
      <span className="absolute left-[32%] right-2 top-6 block h-4 border-2" style={{ borderColor: ink }}><span className="m-0.5 block h-1 w-1/2 bg-[#F59E0B]" /></span>
      <span className="absolute left-[32%] top-[52%] block h-2 w-6 bg-[#2DD4BF]" />
    </span>
  )
}

function Mini({ dark, split }: { dark?: boolean; split?: boolean }) {
  return (
    <span className="relative block h-20 w-full overflow-hidden">
      <Body dark={!!dark && !split} />
      {split && <span className="absolute inset-0 block" style={{ clipPath: 'inset(0 0 0 50%)' }}><Body dark /></span>}
    </span>
  )
}

const TILES: { value: ThemeMode; label: string; sub: string; mini: React.ReactNode }[] = [
  { value: 'light', label: 'Light', sub: 'Smoke paper', mini: <Mini /> },
  { value: 'dark', label: 'Dark', sub: 'Jet night', mini: <Mini dark /> },
  { value: 'system', label: 'System', sub: 'Follow device', mini: <Mini split /> },
]

export function AppearanceSection() {
  const [mode, setMode] = useThemeMode()
  const [reduce, setReduce] = useReduceMotion()

  return (
    <Panel className="p-5 md:p-6">
      <div role="radiogroup" aria-label="Theme" className="grid gap-4 sm:grid-cols-3">
        {TILES.map((t) => {
          const on = mode === t.value
          return (
            <button key={t.value} type="button" role="radio" aria-checked={on} onClick={() => setMode(t.value)}
              className={cn('st-focus relative border-[3px] border-[var(--st-ink)] bg-card text-left transition-all duration-200', on ? 'shadow-[0_0_0_4px_var(--turquoise)] -translate-y-0.5' : 'hover:-translate-y-0.5 hover:shadow-[var(--st-hard-sm)]')}>
              {on && <span className="st-pop st-label absolute -right-2 -top-3 z-10 flex items-center gap-1 border-2 border-[var(--st-ink)] bg-primary px-1.5 py-0.5 text-[9px] text-primary-foreground"><Check className="size-3" strokeWidth={4} /> On</span>}
              <span className="block border-b-[3px] border-[var(--st-ink)]">{t.mini}</span>
              <span className="block p-3">
                <span className="st-display block text-base">{t.label}</span>
                <span className="st-label block text-[9px] text-muted-foreground">{t.sub}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t-[3px] border-dashed border-[var(--st-ink)] pt-5">
        <div>
          <p className="st-display text-base">Reduce motion</p>
          <p className="st-mono text-[11px] text-muted-foreground">Calms stamps, shakes and slides. Your device setting is always respected.</p>
        </div>
        <button type="button" role="switch" aria-checked={reduce} aria-label="Reduce motion" onClick={() => setReduce(!reduce)}
          className="st-focus relative h-9 w-[68px] shrink-0 border-[3px] border-[var(--st-ink)] bg-muted shadow-[var(--st-hard-sm)]">
          <span className={cn('absolute inset-y-0.5 left-0.5 w-7 border-2 border-[var(--st-ink)] transition-transform duration-200 ease-[cubic-bezier(0.3,1.4,0.5,1)]', reduce ? 'translate-x-[28px] bg-primary' : 'translate-x-0 bg-[var(--st-ink)]')} />
          <span className="st-label absolute inset-y-0 right-1.5 grid place-items-center text-[8px] text-muted-foreground" style={{ display: reduce ? 'none' : undefined }}>Off</span>
          <span className="st-label absolute inset-y-0 left-1.5 grid place-items-center text-[8px]" style={{ display: reduce ? undefined : 'none' }}>On</span>
        </button>
      </div>
    </Panel>
  )
}
