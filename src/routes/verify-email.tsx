// src/routes/verify-email.tsx
// Nem az _auth alatt van: megerősítés után a user már be van lépve, a guest guard kidobná.
import { createFileRoute } from '@tanstack/react-router'
import { VerifyEmailPage } from '#/features/auth/pages/verify-email-page'

export const Route = createFileRoute('/verify-email')({
  ssr: false,
  component: () => (
    <div className="flex min-h-screen items-center justify-center p-4">
      <VerifyEmailPage />
    </div>
  ),
})