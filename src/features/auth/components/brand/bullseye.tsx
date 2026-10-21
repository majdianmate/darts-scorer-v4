import { cn } from '#/lib/utils'

/** Kis céltábla ikon (logó, 404 oldal). */
export function Bullseye({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('h-7 w-7 shrink-0', className)}>
      <circle cx="16" cy="16" r="15" className="fill-board-red" />
      <circle cx="16" cy="16" r="11" className="fill-board-cream" />
      <circle cx="16" cy="16" r="7" className="fill-board-green" />
      <circle cx="16" cy="16" r="3" className="fill-board-red" />
    </svg>
  )
}
