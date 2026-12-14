import { Link, useRouter } from '@tanstack/react-router'
import { OrSeparator } from '#/components/form/or-separator'
import { safeRedirect } from '#/lib/safe-redirect'
import { AuthCard } from '../components/auth-card'
import { GoogleButton } from '../components/google-button'
import { SignInForm } from '../components/sign-in-form'

/** A belépő oldal. A `redirectTo` az az útvonal, ahova belépés után visszamegyünk. */
export function SignInPage({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter()
  return (
    <AuthCard
      eyebrow="Sign in"
      title="Back on the oche."
      footer={
        <>
          <span className="au-mono">No account? </span>
          <Link to="/sign-up" className="au-link">
            Sign up
          </Link>
        </>
      }
    >
      <SignInForm onSuccess={() => router.history.push(safeRedirect(redirectTo))} />
      <OrSeparator />
      <GoogleButton redirectTo={redirectTo} />
    </AuthCard>
  )
}