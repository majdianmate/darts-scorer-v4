import { cn } from '#/lib/utils'
import { Bullseye } from './brand/bullseye'

/** Betöltés-jelző: pulzáló céltábla. */
export function PageSpinner({ fullScreen = false, className }: { fullScreen?: boolean; className?: string }) {
  return (
    <div
      role="status"
      className={cn('flex items-center justify-center', fullScreen ? 'min-h-screen' : 'min-h-[40vh]', className)}
    >
      <Bullseye className="h-10 w-10 animate-pulse" />
      <span className="sr-only">Loading</span>
    </div>
  )
}
