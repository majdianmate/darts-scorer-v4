// features/auth/pages/sign-in-page.tsx
import { Link, useRouter } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { SignInForm } from '../components/sign-in-form'
import { safeRedirect } from '../utils/safe-redirect'
import { OrDivider } from '../components/or-divider'
import { GoogleButton } from '../components/google-button'

export function SignInPage({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in with your email"
      footer={
        <>
          No account yet?
          <Link
            to="/sign-up"
            className="ml-1 font-medium text-foreground underline"
          >
            Sign up
          </Link>
        </>
      }
    >
      <SignInForm
        onSuccess={() => router.history.push(safeRedirect(redirectTo))}
      />
      <OrDivider />
      <GoogleButton redirectTo={redirectTo} />
      </AuthCard>
  )
}
