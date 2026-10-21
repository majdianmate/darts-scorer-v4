// features/auth/pages/forgot-password-page.tsx
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { MailCheck } from 'lucide-react'
import { AuthCard } from '../components/auth-card'
import { ForgotPasswordForm } from '../components/forgot-password-form'

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo) {
    return (
      <AuthCard title="Check your inbox">
        <div className="flex flex-col items-center gap-3 text-center">
          <MailCheck className="h-10 w-10 text-primary" />
          <p className="text-sm text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>,
            we sent a link to reset the password.
          </p>
          <Link to="/sign-in" className="text-sm underline">
            Back to sign in
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a reset link"
      footer={
        <Link to="/sign-in" className="font-medium text-foreground underline">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm onSuccess={setSentTo} />
    </AuthCard>
  )
}