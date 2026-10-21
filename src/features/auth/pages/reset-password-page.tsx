import { Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { AuthCard } from '../components/auth-card'
import { NewPasswordForm } from '../components/new-password-form'
import { PageSpinner } from '../components/page-spinner'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

export function ResetPasswordPage() {
  const { status } = useAuthLinkStatus()
  const navigate = useNavigate()

  if (status === 'checking') return <PageSpinner />

  if (status === 'error') {
    return (
      <AuthCard title="This link doesn't work" description="It is invalid or has expired. Request a new one.">
        <Link to="/forgot-password" className="text-sm font-medium underline underline-offset-4">
          Request a new link
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password" description="You'll be signed in once it's saved.">
      <NewPasswordForm
        submitLabel="Save password"
        onSuccess={() => {
          toast.success('Password updated')
          navigate({ to: '/' })
        }}
      />
    </AuthCard>
  )
}
