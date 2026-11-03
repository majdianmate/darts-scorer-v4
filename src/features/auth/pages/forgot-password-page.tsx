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
        <div className="space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-white shadow-lg shadow-tint/30">
            <MailCheck aria-hidden className="h-6 w-6" />
          </div>
          <p className="text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, we sent a link to
            reset the password.
          </p>
          <Link to="/sign-in" className="text-sm font-medium underline underline-offset-4">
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
        <Link to="/sign-in" className="font-medium text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm onSuccess={setSentTo} />
    </AuthCard>
  )
}
