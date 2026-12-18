import { createFileRoute } from '@tanstack/react-router'
import { AuthShell } from '#/features/auth/components/auth-shell'
import { OnboardingPage } from '#/features/profile/pages/onboarding-page'
import { requireAuth } from '#/features/auth/route-guard'

/** Nem az `_authenticated` alatt van: az ottani kapu ide irányít, és nem szabad, hogy visszairányítson. */
export const Route = createFileRoute('/onboarding')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: () => (
    <AuthShell>
      <OnboardingPage />
    </AuthShell>
  ),
})