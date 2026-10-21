// src/components/error-page.tsx
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'

export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-2xl font-semibold">Something went wrong</p>
      {import.meta.env.DEV && (
        <pre className="max-w-xl overflow-auto text-left text-xs text-destructive">
        </pre>
      )}
      <Button
        onClick={() => {
          reset()
          router.invalidate()
        }}
      >
        Try again
      </Button>
    </div>
  )
}