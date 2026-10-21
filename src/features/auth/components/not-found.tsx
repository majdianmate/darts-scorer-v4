// src/components/not-found.tsx
import { Link } from '@tanstack/react-router'
import { buttonVariants } from '#/components/ui/button'

export function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-6xl font-bold">404</p>
      <p className="text-muted-foreground">This page doesn't exist.</p>
      <Link to="/" className={buttonVariants()}>
        Go home
      </Link>
    </div>
  )
}