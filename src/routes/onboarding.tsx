import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { requireAuth } from '#/features/auth/lib/route-guards'
import { OnboardingPage } from '#/features/auth/pages/onboarding-page'

export const Route = createFileRoute('/onboarding')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: () => (
    <AuthShell>
      <OnboardingPage />
    </AuthShell>
  ),
})
