// features/auth/pages/reset-password-page.tsx
import { Link, useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { AuthCard } from '../components/auth-card'
import { NewPasswordForm } from '../components/new-password-form'
import { useAuthLinkStatus } from '../hooks/use-auth-link-status'

export function ResetPasswordPage() {
  const { status } = useAuthLinkStatus()
  const navigate = useNavigate()

  if (status === 'checking') {
    return (
      <AuthCard title="Checking your link">
        <div className="flex justify-center py-6">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AuthCard>
    )
  }

  if (status === 'error') {
    return (
      <AuthCard
        title="Link problem"
        description="This reset link is invalid or has expired. Request a new one."
      >
        <Link to="/forgot-password" className="block text-center text-sm underline">
          Request a new link
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Set a new password">
      <NewPasswordForm
        onSuccess={() => {
          toast.success('Password updated')
          navigate({ to: '/' })
        }}
      />
    </AuthCard>
  )
}