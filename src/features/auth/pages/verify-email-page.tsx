import { Link } from '@tanstack/react-router'
import { CheckCircle2, TriangleAlert } from 'lucide-react'
import { buttonVariants } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { AuthCard } from '../components/auth-card'
import { PageSpinner } from '../components/page-spinner'
import { ResendVerificationForm } from '../components/resend-verification-form'
import { brandButtonClasses } from '../components/submit-button'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

export function VerifyEmailPage() {
  const { status, errorCode } = useAuthLinkStatus()

  if (status === 'checking') return <PageSpinner />

  if (status === 'ready') {
    return (
      <AuthCard title="Email confirmed" description="Your account is active.">
        <div className="space-y-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-white shadow-lg shadow-tint/30">
            <CheckCircle2 aria-hidden className="h-6 w-6" />
          </div>
          <Link to="/" className={cn(buttonVariants(), brandButtonClasses, 'w-full')}>
            Continue
          </Link>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="This link doesn't work"
      description={
        errorCode === 'otp_expired'
          ? 'It has expired or was already used.'
          : "We couldn't confirm your email with this link."
      }
    >
      <div className="space-y-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert aria-hidden className="h-6 w-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          If you opened the link on another device, your email may already be confirmed, so try signing in. Otherwise
          request a new link:
        </p>
        <ResendVerificationForm />
        <Link to="/sign-in" className="block text-center text-sm font-medium underline underline-offset-4">
          Back to sign in
        </Link>
      </div>
    </AuthCard>
  )
}
