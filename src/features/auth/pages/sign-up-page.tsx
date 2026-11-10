import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { CheckEmailNotice } from '../components/check-email-notice'
import { GoogleButton } from '../components/google-button'
import { OrDivider } from '../components/or-divider'
import { SignUpForm } from '../components/sign-up-form'

export function SignUpPage() {
  const navigate = useNavigate()
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  if (pendingEmail) {
    return (
      <AuthCard title="Check your inbox">
        <CheckEmailNotice email={pendingEmail} />
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Create your account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/sign-in" className="text-foreground font-bold text-foreground underline decoration-warning decoration-2 underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <SignUpForm
          onSuccess={(result) => {
            if (result.needsEmailConfirmation) setPendingEmail(result.email)
            else navigate({ to: '/' }) // ha a Supabase-ben nincs megerősítés, már be van lépve
          }}
        />
        <OrDivider />
        <GoogleButton label="Sign up with Google" />
      </div>
    </AuthCard>
  )
}
