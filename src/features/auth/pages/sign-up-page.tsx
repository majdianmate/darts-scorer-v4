import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { CheckEmailNotice } from '../components/check-email-notice'
import { GoogleButton } from '../components/google-button'
import { OrDivider } from '../components/or-divider'
import { SignUpForm, type SignUpStep } from '../components/sign-up-form'
import { StepIndicator } from '../components/step-indicator'

const STEPS = ['Account', 'Profile'] as const

export function SignUpPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<SignUpStep>(1)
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
      title={step === 1 ? 'Create your account' : 'Set up your profile'}
      description={step === 1 ? 'Start with your email and a password.' : "Choose how you'll appear to other players."}
      footer={
        step === 1 ? (
          <>
            Already have an account?
            <Link to="/sign-in" className="ml-1 font-medium text-foreground underline underline-offset-4">
              Sign in
            </Link>
          </>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <StepIndicator current={step} steps={STEPS} />
        {step === 1 && (
          <>
            <GoogleButton label="Sign up with Google" />
            <OrDivider />
          </>
        )}
        <SignUpForm
          step={step}
          onStepChange={setStep}
          onSuccess={(result) => {
            if (result.needsEmailConfirmation) setPendingEmail(result.email)
            else navigate({ to: '/' }) // ha a Supabase-ben nincs megerősítés, már be van lépve
          }}
        />
      </div>
    </AuthCard>
  )
}
