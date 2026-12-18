import { useNavigate } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'
import { PageSpinner } from '#/components/spinner'
import { useCurrentUser } from '../hooks/use-current-user'

/** Belépett felhasználó, aki még nem fejezte be az onboardingot → /onboarding. Addig a gyerekeket nem mutatja. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()
  const needsOnboarding = Boolean(profile) && !profile?.isOnboarded

  useEffect(() => {
    if (needsOnboarding) void navigate({ to: '/onboarding', replace: true })
  }, [needsOnboarding, navigate])

  if (isLoading || needsOnboarding) return <PageSpinner className="min-h-screen" />
  return <>{children}</>
}