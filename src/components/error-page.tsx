import { primaryButtonClasses } from '#/features/auth/components/submit-button'

export function ErrorPage({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : 'Something went wrong.'
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="brut bg-card w-full max-w-sm space-y-5 rounded-2xl p-8 text-center">
        <p className="text-xl font-semibold">Something went wrong</p>
        <p className="break-words text-sm text-muted-foreground">{message}</p>
        <a href="/" className={primaryButtonClasses}>
          Reload
        </a>
      </div>
    </main>
  )
}
