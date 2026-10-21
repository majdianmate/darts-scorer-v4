// src/routes/reset-password.tsx  (nem az _auth alatt: a user itt már be van léptetve)
import { createFileRoute } from '@tanstack/react-router'
import { ResetPasswordPage } from '#/features/auth/pages/reset-password-page'

export const Route = createFileRoute('/reset-password')({
  ssr: false,
  component: () => (
    <div className="flex min-h-screen items-center justify-center p-4">
      <ResetPasswordPage />
    </div>
  ),
})