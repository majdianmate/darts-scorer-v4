import { createFileRoute, Outlet } from '@tanstack/react-router'
import { OnboardingGate } from '#/features/profile/components/onboarding-gate'
import { requireAuth } from '#/features/auth/route-guard'

/** A belépést igénylő oldalak közös rétege: belépés nélkül a /sign-in-re dob, onboarding nélkül az /onboarding-ra. Csak a böngészőben fut, mert a munkamenet ott van. */
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  return (
    <OnboardingGate>
      <Outlet />
    </OnboardingGate>
  )
}