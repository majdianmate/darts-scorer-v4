import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { OnboardingWizard } from '../components/onboarding-wizard'
import { useCurrentUser } from '../hooks/use-current-user'

/** Az /onboarding oldal: betölti a profilt, majd a varázslót mutatja. Aki már kész, azt a főoldalra küldi. */
export function OnboardingPage() {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (profile?.isOnboarded) void navigate({ to: '/', replace: true })
  }, [profile?.isOnboarded, navigate])

  if (isLoading || !profile) {
    return (
      <div role="status" className="grid place-items-center py-24">
        <span className="au-spinner" style={{ width: 40, height: 40 }} />
        <span className="sr-only">Loading</span>
      </div>
    )
  }

  return <OnboardingWizard profile={profile} />
}