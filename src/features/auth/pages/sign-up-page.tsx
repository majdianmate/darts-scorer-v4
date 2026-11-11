import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { OrSeparator } from '../components/au-ui'
import { CheckEmailPanel } from '../components/check-email-panel'
import { GoogleButton } from '../components/google-button'
import { SignUpForm } from '../components/sign-up-form'

export function SignUpPage() {
  const navigate = useNavigate()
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
          <Link to="/sign-in" className="au-link">Sign in</Link>
        </>
      }
    >
      <SignUpForm
        onSuccess={(result) => {
          if (result.needsEmailConfirmation) setPendingEmail(result.email)
          else navigate({ to: '/' }) // ha a Supabase-ben nincs megerősítés, már be van lépve
        }}
      />
      <OrSeparator />
      <GoogleButton label="Continue with Google" />
    </AuthCard>
  )
}
