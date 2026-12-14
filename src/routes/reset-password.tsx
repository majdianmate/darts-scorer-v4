import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { ResetPasswordPage } from '#/features/auth/pages/reset-password-page'

/** Nem a `_auth` alatt van: a levélből érkezve a felhasználó már be van lépve, a vendég-őr visszadobná. */
export const Route = createFileRoute('/reset-password')({
  ssr: false,
  component: () => (
    <AuthShell>
      <ResetPasswordPage />
    </AuthShell>
  ),
})