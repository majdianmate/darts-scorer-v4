import { Link } from '@tanstack/react-router'
import { Bullseye } from '#/features/auth/components/brand/bullseye'
import { brandButtonClasses } from '#/features/auth/components/submit-button'

export function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex items-center gap-2 font-display text-8xl font-extrabold tracking-tighter sm:text-9xl">
        4
        <Bullseye className="h-20 w-20 sm:h-28 sm:w-28" />
        4
      </div>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold">Missed the board</h1>
        <p className="text-muted-foreground">That page doesn't exist or has moved.</p>
      </div>
      <Link to="/" className={brandButtonClasses}>
        Back to the oche
      </Link>
    </main>
  )
}
