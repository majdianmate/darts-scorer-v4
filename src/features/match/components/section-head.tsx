import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

/** Számozott szekciófejléc ("01 GAME"); a `filled` változat a színes sáv. */
export function SectionHead({ n, title, filled = false, children }: { n: string; title: string; filled?: boolean; children?: ReactNode }) {
  return (
    <header className={cn('flex flex-wrap items-center justify-between gap-4 px-5 py-4', filled && 'border-b-[3px] border-[var(--mt-ink)] bg-primary')}>
      <div className="flex items-center gap-3">
        <span className="-rotate-3 border-2 border-[var(--mt-ink)] bg-warning px-2 py-1 font-mono text-sm font-black text-[#1F2937] shadow-[2px_2px_0_var(--mt-ink)]">{n}</span>
        <h2 className={cn('text-3xl font-black uppercase tracking-tight', filled ? 'text-primary-foreground' : 'text-foreground')}>{title}</h2>
      </div>
      {children}
    </header>
  )
}