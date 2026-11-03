import { cn } from '#/lib/utils'

/** Logó-jel: egyszerű, kék céltábla. */
export function Bullseye({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('h-7 w-7 shrink-0', className)}>
      <circle cx="16" cy="16" r="14" className="fill-tint" />
      <circle cx="16" cy="16" r="10" className="fill-white/90" />
      <circle cx="16" cy="16" r="6" className="fill-tint" />
      <circle cx="16" cy="16" r="2.5" className="fill-white" />
    </svg>
  )
}
