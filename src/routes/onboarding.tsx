// src/routes/onboarding.tsx  (belépve kell lenni, de a gate-es layoutján kívül van)
import { createFileRoute } from '@tanstack/react-router'
import { requireAuth } from '#/features/auth/lib/route-guards'
import { OnboardingPage } from '#/features/auth/pages/onboarding-page'

export const Route = createFileRoute('/onboarding')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: () => (
    <div className="flex min-h-screen items-center justify-center p-4">
      <OnboardingPage />
    </div>
  ),
})