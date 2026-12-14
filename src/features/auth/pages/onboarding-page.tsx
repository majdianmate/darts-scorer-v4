import { useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { OnboardingWizard } from '../components/onboarding-wizard'
import { useCurrentUser } from '../../../hooks/use-current-user'

export function OnboardingPage() {
  const { profile, isLoading } = useCurrentUser()
  const navigate = useNavigate()

  // Aki már kész van, annak nincs itt dolga
  useEffect(() => {
    if (profile?.isOnboarded) navigate({ to: '/', replace: true })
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
