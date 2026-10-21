// features/auth/pages/sign-in-page.tsx
import { Link, useRouter } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { SignInForm } from '../components/sign-in-form'
import { safeRedirect } from '../utils/safe-redirect'

export function SignInPage({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in with your email"
      footer={
        <>
          No account yet?
          <Link to="/sign-up" className="ml-1 font-medium text-foreground underline">
            Sign up
          </Link>
        </>
      }
    >
      <SignInForm onSuccess={() => router.history.push(safeRedirect(redirectTo))} />
    </AuthCard>
  )
}