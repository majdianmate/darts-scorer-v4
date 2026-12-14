import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { OrSeparator } from '#/components/form/or-separator'
import { AuthCard } from '../components/auth-card'
import { CheckEmailPanel } from '../components/check-email-panel'
import { GoogleButton } from '../components/google-button'
import { SignUpForm } from '../components/sign-up-form'

/** A regisztrációs oldal. Ha e-mail-megerősítés kell, "check your inbox" állapotra vált; ha nem, a főoldalra lép. */
export function SignUpPage() {
  const router = useRouter()
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  if (pendingEmail) {
    return <CheckEmailPanel variant="verify" email={pendingEmail} onChangeEmail={() => setPendingEmail(null)} />
  }

  return (
    <AuthCard
      eyebrow="Sign up"
      title="Step up to the line."
      footer={
        <>
          <span className="au-mono">Already playing? </span>
          <Link to="/sign-in" className="au-link">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm onSuccess={(result) => (result.needsEmailConfirmation ? setPendingEmail(result.email) : router.history.push('/'))} />
      <OrSeparator />
      <GoogleButton />
    </AuthCard>
  )
}