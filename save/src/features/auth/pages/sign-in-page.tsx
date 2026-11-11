import { Link, useRouter } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { GoogleButton } from '../components/google-button'
import { OrDivider } from '../components/or-divider'
import { SignInForm } from '../components/sign-in-form'
import { safeRedirect } from '../utils/safe-redirect'

export function SignInPage({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()

  return (
    <AuthCard
      title="Sign in"
      description="Welcome back."
      footer={
        <>
          New here?{' '}
          <Link to="/sign-up" className="text-foreground font-bold text-foreground underline decoration-warning decoration-2 underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <SignInForm onSuccess={() => router.history.push(safeRedirect(redirectTo))} />
        <OrDivider />
        <GoogleButton redirectTo={redirectTo} />
      </div>
    </AuthCard>
  )
}
