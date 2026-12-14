import { useEffect } from 'react'
import { createFileRoute, Outlet, useNavigate, useLocation } from '@tanstack/react-router'
import { OnboardingGate } from '#/features/auth/components/onboarding-gate'
import { useSession } from '#/hooks/use-session'
import { requireAuth } from '#/features/auth/lib/route-guards'

/** EGYSZERŰ keret (04-auth): csak a belépés-védelem és az onboarding. A Sidebar és a realtime a 14-app-shellben kerül ide. */
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { data: session, isSuccess } = useSession()
  const navigate = useNavigate()
  const { href } = useLocation()

  // Ha közben megszűnik a munkamenet (kijelentkezés másik fülön, lejárt token)
  useEffect(() => {
    if (isSuccess && !session) void navigate({ to: '/sign-in', search: { redirect: href } })
  }, [isSuccess, session, navigate, href])

  return (
    <main className="min-h-screen w-full">
      <OnboardingGate>
        <div className="flex w-full justify-center py-10">
          <Outlet />
        </div>
      </OnboardingGate>
    </main>
  )
}