import { useEffect } from 'react'
import { createFileRoute, Outlet, useNavigate, useLocation } from '@tanstack/react-router'
import { OnboardingGate } from '#/features/auth/components/onboarding-gate'
import { useSession } from '#/features/auth/hooks/use-session'
import { requireAuth } from '#/features/auth/lib/route-guards'
import { Sidebar } from '#/components/Sidebar/Sidebar'
import { useRealtime } from '../hooks/use-realtime'

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { data: session, isSuccess } = useSession()
  const navigate = useNavigate()
  const { href } = useLocation()
  useRealtime()

  // Ha közben megszűnik a munkamenet (kijelentkezés másik fülön, lejárt token)
  useEffect(() => {
    if (isSuccess && !session) void navigate({ to: '/sign-in', search: { redirect: href } })
  }, [isSuccess, session, navigate, href])

  return (
    <div className="min-h-screen">
      <main className="w-full">
        <OnboardingGate>
          <Sidebar>
          <div className='py-10 w-full flex justify-center'>
              <Outlet />
            </div>
          </Sidebar>
        </OnboardingGate>
      </main>
    </div>
  )
}
