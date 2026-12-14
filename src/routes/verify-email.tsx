import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { VerifyEmailPage } from '#/features/auth/pages/verify-email-page'

/** Nem a `_auth` alatt van: a levélből érkezve a felhasználó már be van lépve, a vendég-őr visszadobná. */
export const Route = createFileRoute('/verify-email')({
  ssr: false,
  component: () => (
    <AuthShell>
      <VerifyEmailPage />
    </AuthShell>
  ),
})