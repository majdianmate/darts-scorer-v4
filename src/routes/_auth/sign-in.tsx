// src/routes/sign-in.tsx
import { createFileRoute } from '@tanstack/react-router'
import { SignInPage } from '#/features/auth/pages/sign-in-page'

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: function SignInRoute() {
    const { redirect } = Route.useSearch()
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <SignInPage redirectTo={redirect} />
      </div>
    )
  },
})