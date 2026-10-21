import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { ResetPasswordPage } from '#/features/auth/pages/reset-password-page'

export const Route = createFileRoute('/reset-password')({
  ssr: false,
  component: () => (
    <AuthShell>
      <ResetPasswordPage />
    </AuthShell>
  ),
})
