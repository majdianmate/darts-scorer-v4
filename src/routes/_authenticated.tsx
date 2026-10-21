import { useEffect } from 'react'
import { createFileRoute, Outlet, useNavigate, useLocation } from '@tanstack/react-router'
import { AppHeader } from '#/features/auth/components/app-header'
import { OnboardingGate } from '#/features/auth/components/onboarding-gate'
import { useSession } from '#/features/auth/hooks/use-session'
import { requireAuth } from '#/features/auth/lib/route-guards'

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
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <OnboardingGate>
          <Outlet />
        </OnboardingGate>
      </main>
    </div>
  )
}
