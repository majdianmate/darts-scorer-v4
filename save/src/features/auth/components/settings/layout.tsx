import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** Számozott szekció: "01 PROFILE" + egysoros leírás + tartalom. */
export function Section({ id, n, title, hint, children, delay = 0 }: { id: string; n: string; title: string; hint: string; children: ReactNode; delay?: number }) {
  return (
    <section id={id} data-section className="st-rise scroll-mt-6" style={{ animationDelay: `${delay}ms` }} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="st-display text-3xl leading-none md:text-4xl">
        <span className="text-[var(--dark-cyan)] dark:text-primary">{n}</span> {title}
      </h2>
      <p className="st-mono mt-2 text-[11px] text-muted-foreground">{hint}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('border-[3px] border-[var(--st-ink)] bg-card shadow-[var(--st-hard-lg)]', className)}>{children}</div>
}

export const smallLabel = 'st-label text-muted-foreground'

type BtnTone = 'primary' | 'plain' | 'dark' | 'danger'
const tones: Record<BtnTone, string> = {
  primary: 'bg-primary text-primary-foreground',
  plain: 'bg-card text-foreground',
  dark: 'bg-[var(--st-ink)] text-background',
  danger: 'bg-destructive text-white',
}
export function btn(tone: BtnTone = 'plain', size: 'sm' | 'md' = 'md') {
  return cn(
    'st-focus st-press st-label inline-flex shrink-0 items-center justify-center gap-2 border-[3px] border-[var(--st-ink)] text-[11px] tracking-[0.16em]',
    size === 'md' ? 'h-11 px-5' : 'h-9 px-3',
    tones[tone],
  )
}

/** Mező: mono címke + vastag keretes input; fókuszra narancs eltolt árnyék. */
export function Field({ label, hint, error, children }: { label: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <label className={cn('block space-y-2', error && 'st-shake')}>
      <span className={smallLabel}>{label}</span>
      {children}
      {error ? <span role="alert" className="st-mono block text-[11px] font-bold text-destructive">{error}</span> : hint ? <span className="st-mono block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  )
}

export const inputClass = (invalid?: boolean) =>
  cn(
    'h-12 w-full border-[3px] border-[var(--st-ink)] bg-background px-3 font-semibold outline-none transition-shadow',
    'placeholder:font-normal placeholder:text-muted-foreground/60 focus:shadow-[4px_4px_0_var(--warning)]',
    invalid && 'border-destructive shadow-[3px_3px_0_var(--destructive)]',
  )

/** Bélyeg-matrica: kicsit elforgatott, pop animációval. */
export function Stamp({ children, tone = 'primary', className }: { children: ReactNode; tone?: 'primary' | 'deep' | 'warn' | 'danger'; className?: string }) {
  const t = { primary: 'bg-primary text-primary-foreground', deep: 'bg-[var(--dark-cyan)] text-white', warn: 'bg-warning text-primary-foreground', danger: 'bg-destructive text-white' }[tone]
  return <span className={cn('st-pop st-label inline-flex items-center gap-1.5 border-2 border-[var(--st-ink)] px-2 py-1 text-[10px]', t, className)}>{children}</span>
}
