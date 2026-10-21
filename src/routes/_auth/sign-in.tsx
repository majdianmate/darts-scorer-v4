import { createFileRoute } from '@tanstack/react-router'
import { SignInPage } from '#/features/auth/pages/sign-in-page'

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: function SignIn() {
    const { redirect } = Route.useSearch()
    return <SignInPage redirectTo={redirect} />
  },
})
