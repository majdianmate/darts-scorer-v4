import { useEffect, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useCurrentUser } from '../../../hooks/use-current-user'
import { PageSpinner } from './page-spinner'

/** Belépett user, aki még nem fejezte be az onboardingot -> /onboarding */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()
  const needsOnboarding = !!profile && !profile.isOnboarded

  useEffect(() => {
    if (needsOnboarding) navigate({ to: '/onboarding', replace: true })
  }, [needsOnboarding, navigate])

  if (isLoading || needsOnboarding) return <PageSpinner fullScreen />
  return <>{children}</>
}
