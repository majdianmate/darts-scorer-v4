import { Link } from '@tanstack/react-router'
import { Dartboard } from '#/features/auth/components/dartboard'
import { primaryButtonClasses } from '#/features/auth/components/submit-button'

export function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="flex items-center gap-2 text-[9rem] font-black leading-none tracking-tighter sm:text-[12rem]">
        4
        <Dartboard className="size-[7rem] sm:size-[9.5rem]" />
        4
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight">Missed the board.</h1>
        <p className="text-muted-foreground">That page doesn't exist or has moved.</p>
      </div>
      <Link to="/" className={primaryButtonClasses}>
        Back to the oche
      </Link>
    </main>
  )
}
