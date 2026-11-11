import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { ForgotPasswordForm } from '../components/forgot-password-form'

const link = 'text-foreground font-bold text-foreground underline decoration-warning decoration-2 underline-offset-4'

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo) {
    return (
      <AuthCard title="Check your inbox">
        <div className="space-y-5">
          <p className="text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, we sent a link to reset
            the password.
          </p>
          <Link to="/sign-in" className={`${link} text-sm`}>
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      footer={
        <Link to="/sign-in" className={link}>
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm onSuccess={setSentTo} />
    </AuthCard>
  )
}
