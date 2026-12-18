import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

export const labelCls =
  'font-mono text-[0.6rem] font-bold uppercase tracking-widest'

/** Egy szám-csempe (Lovable: brut-flat + címke + `num` érték). */
export function StatTile({
  label,
  value,
  sub,
  title,
  className,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  title?: string
  className?: string
}) {
  return (
    <div
      title={title}
      className={cn('brut-flat min-w-0 bg-card px-2.5 py-2', className)}
    >
      <p className={cn(labelCls, 'text-muted-foreground')}>{label}</p>
      <p className="num truncate text-xl leading-tight">{value}</p>
      {sub ? (
        <p className="font-mono text-[0.6rem] font-bold text-muted-foreground">
          {sub}
        </p>
      ) : null}
    </div>
  )
}

/** Szakasz-cím (Lovable: `display text-2xl`). */
export function SectionTitle({
  children,
  hint,
}: {
  children: ReactNode
  hint?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="display text-2xl">{children}</h2>
      {hint ? (
        <p className={cn(labelCls, 'text-muted-foreground')}>{hint}</p>
      ) : null}
    </div>
  )
}
