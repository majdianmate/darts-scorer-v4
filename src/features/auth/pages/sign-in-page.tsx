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
      description="Welcome back. Enter your details to continue."
      footer={
        <>
          New here?
          <Link to="/sign-up" className="ml-1 font-medium text-foreground underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        <GoogleButton redirectTo={redirectTo} />
        <OrDivider />
        <SignInForm onSuccess={() => router.history.push(safeRedirect(redirectTo))} />
      </div>
    </AuthCard>
  )
}
