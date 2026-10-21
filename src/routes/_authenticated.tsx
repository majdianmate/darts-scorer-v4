// src/routes/_authenticated.tsx
import { useEffect } from 'react'
import { createFileRoute, Outlet, useNavigate } from '@tanstack/react-router'
import { OnboardingGate } from '#/features/auth/components/onboarding-gate'
import { useSession } from '#/features/auth/hooks/use-session'
import { requireAuth } from '#/features/auth/lib/route-guards'

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: ({ location }) => requireAuth(location),
  component: function AuthenticatedLayout() {
    const { data: session, isPending } = useSession()
    const navigate = useNavigate()

    useEffect(() => {
      if (!isPending && !session) navigate({ to: '/sign-in' })
    }, [isPending, session, navigate])

    return (
      <OnboardingGate>
        <Outlet />
      </OnboardingGate>
    )
  },
})