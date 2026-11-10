import { Link } from '@tanstack/react-router'
import { AuthCard } from '../components/auth-card'
import { PageSpinner } from '../components/page-spinner'
import { ResendVerificationForm } from '../components/resend-verification-form'
import { primaryButtonClasses } from '../components/submit-button'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

export function VerifyEmailPage() {
  const { status, errorCode } = useAuthLinkStatus()

  if (status === 'checking') return <PageSpinner />

  if (status === 'ready') {
    return (
      <AuthCard title="Email confirmed" description="Your account is active.">
        <Link to="/" className={`${primaryButtonClasses} w-full`}>
          Continue
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="This link doesn't work"
      description={errorCode === 'otp_expired' ? 'It has expired or was already used.' : "We couldn't confirm your email."}
    >
      <div className="space-y-5">
        <ResendVerificationForm />
        <Link to="/sign-in" className="block text-center text-sm text-foreground font-bold text-foreground underline decoration-warning decoration-2 underline-offset-4">
          Back to sign in
        </Link>
      </div>
    </AuthCard>
  )
}
