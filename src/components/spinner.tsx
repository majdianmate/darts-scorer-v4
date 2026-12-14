import { cn } from '#/lib/utils'

/** Forgó jelző: a betöltés egyetlen jele az egész appban. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn('inline-block size-6 animate-spin rounded-full border-[3px] border-foreground border-t-transparent', className)}
    />
  )
}

/** Teljes szélességű, középre igazított betöltés-jelző egy oldal vagy szakasz helyén. */
export function PageSpinner({ className }: { className?: string }) {
  return (
    <div className={cn('grid min-h-40 w-full place-items-center', className)}>
      <Spinner className="size-8" />
    </div>
  )
}