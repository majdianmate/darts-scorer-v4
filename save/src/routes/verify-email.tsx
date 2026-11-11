import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { VerifyEmailPage } from '#/features/auth/pages/verify-email-page'

export const Route = createFileRoute('/verify-email')({
  ssr: false,
  component: () => (
    <AuthShell>
      <VerifyEmailPage />
    </AuthShell>
  ),
})
