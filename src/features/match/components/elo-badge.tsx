import { cn } from '#/lib/utils'

export function EloBadge({ elo, className }: { elo: number | null | undefined; className?: string }) {
  if (elo == null) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border-2 border-black bg-warning px-2 py-0.5 font-mono text-xs font-black uppercase leading-none text-black',
        className,
      )}
    >
      ELO <span className="tabular-nums">{elo}</span>
    </span>
  )
}