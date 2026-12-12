import type { ReactNode } from 'react'
import { AlertTriangle, Check as CheckIcon, CornerDownLeft } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { Check } from '../lib/visit-input'
import '../match.css'

export function KeyCap({ children }: { children: ReactNode }) {
  return <span className="inline-grid size-6 place-items-center rounded border-2 border-foreground/40 text-foreground">{children}</span>
}

/** A beviteli panel kerete: cím, "your turn" matrica, tartalom, szaggatott vonal és billentyű-súgó. */
export function EntryPanel({ title, hints, children }: { title: string; hints: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-box bg-card text-foreground">
      <div className="space-y-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-2xl font-black uppercase tracking-tight">{title}</h3>
          <span className="-rotate-2 border-2 border-[var(--mt-ink)] bg-primary px-2 py-0.5 font-mono text-[11px] font-black uppercase text-primary-foreground">Your turn</span>
        </div>
        {children}
      </div>
      <footer className="mx-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-foreground/25 py-3 font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">
        <span className="flex items-center gap-1.5">{hints}</span>
        <span className="flex items-center gap-1.5">
          <KeyCap><CornerDownLeft className="size-3.5" strokeWidth={3} /></KeyCap> Enter
        </span>
      </footer>
    </section>
  )
}

export function Tile({ label, value, className }: { label: string; value: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-md border-2 border-[var(--mt-ink)] bg-muted/60 px-4 py-3', className)}>
      <p className="font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-4xl font-black leading-none tabular-nums">{value}</p>
    </div>
  )
}

export function EnterButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="mt-box-sm mt-press flex h-16 shrink-0 items-center gap-2 bg-primary px-6 text-xl font-black uppercase text-primary-foreground">
      Enter <CornerDownLeft className="size-5" strokeWidth={3} />
    </button>
  )
}

/** Az aktuális beírás eredménye: zöld pipa vagy piros hiba. */
export function Message({ check }: { check: Check }) {
  if (check.state === 'empty') return <p className="min-h-6" />
  const bad = check.state === 'error'
  return (
    <p className={cn('flex min-h-6 items-center gap-2 text-sm font-bold', bad ? 'text-red-500' : 'text-foreground')}>
      {bad ? <AlertTriangle className="size-4" strokeWidth={3} /> : <CheckIcon className="size-4 text-primary" strokeWidth={4} />}
      {check.message}
    </p>
  )
}