// features/auth/components/onboarding-gate.tsx
// Belépett user, aki még nem fejezte be az onboardingot -> /onboarding
import { useEffect, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'
import { useCurrentUser } from '../hooks/use-current-user'

export function OnboardingGate({ children }: { children: ReactNode }) {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()
  const needsOnboarding = !!profile && !profile.isOnboarded

  useEffect(() => {
    if (needsOnboarding) navigate({ to: '/onboarding', replace: true })
  }, [needsOnboarding, navigate])

  if (isLoading || needsOnboarding) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }
  return <>{children}</>
}