import { Link } from '@tanstack/react-router'
import { TriangleAlert } from 'lucide-react'
import { brandButtonClasses } from '#/features/auth/components/submit-button'

export function ErrorPage({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert aria-hidden className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-bold">That throw went wild</h1>
        <p className="max-w-md text-muted-foreground">{message}</p>
      </div>
      <a href="/" className={brandButtonClasses}>
        Reload
      </a>
    </main>
  )
}
