// features/auth/pages/verify-email-page.tsx
import { Link } from '@tanstack/react-router'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { AuthCard } from '../components/auth-card'
import { ResendVerificationForm } from '../components/resend-verification-form'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

export function VerifyEmailPage() {
  const { status, errorCode } = useAuthLinkStatus()

  if (status === 'checking') {
    return (
      <AuthCard title="Verifying your email">
        <div className="flex justify-center py-6">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AuthCard>
    )
  }

  if (status === 'ready') {
    return (
      <AuthCard title="Email verified">
        <div className="flex flex-col items-center gap-4 text-center">
          <CheckCircle2 className="h-10 w-10 text-primary" />
          <p className="text-sm text-muted-foreground">Your email address is confirmed.</p>
          <Link to="/" className={buttonVariants()}>
            Continue
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Link problem"
      description={
        errorCode === 'otp_expired'
          ? 'This link has expired or was already used.'
          : "We couldn't verify this link."
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          If you opened the link on a different device, your email may already be confirmed, so try
          signing in. Otherwise request a new link:
        </p>
        <ResendVerificationForm />
        <Link to="/sign-in" className="block text-center text-sm underline">
          Back to sign in
        </Link>
      </div>
    </AuthCard>
  )
}