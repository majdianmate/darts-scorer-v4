// features/auth/pages/sign-up-page.tsx
import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { CheckEmailNotice } from '../components/check-email-notice'
import { SignUpForm } from '../components/sign-up-form'
import { GoogleButton } from '../components/google-button'
import { OrDivider } from '../components/or-divider'

export function SignUpPage() {
  const navigate = useNavigate()
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)

  // Sikeres regisztráció után a form helyett az "ellenőrizd a postaládád" nézet jelenik meg
  if (pendingEmail) {
    return (
      <AuthCard title="Check your inbox">
        <CheckEmailNotice email={pendingEmail} />
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Create an account"
      description="Fill in the details below to get started"
      footer={
        <>
          Already have an account?
          <Link
            to="/sign-in"
            className="ml-1 font-medium text-foreground underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm
        onSuccess={(result) => {
          if (result.needsEmailConfirmation) setPendingEmail(result.email)
          else navigate({ to: '/' }) // ha a Supabase-ben nincs megerősítés, már be van lépve
        }}
      />
      <OrDivider />
      <GoogleButton label="Sign up with Google" />
    </AuthCard>
  )
}
