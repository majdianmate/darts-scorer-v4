// features/auth/components/onboarding-form.tsx
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useCompleteOnboarding } from '../hooks/use-complete-onboarding'
import { useZodForm } from '../hooks/use-zod-form'
import { onboardingSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { TextField } from './text-field'
import type { UserType } from '../types/auth.types'

interface OnboardingFormProps {
  profile: UserType
  onSuccess: () => void
}

export function OnboardingForm({ profile, onSuccess }: OnboardingFormProps) {
  // Előtöltjük a jelenlegi (Google-ból jövő, generált) értékekkel
  const form = useZodForm(onboardingSchema, {
    displayName: profile.displayName,
    username: profile.username,
  })
  const { mutate, isPending, error } = useCompleteOnboarding()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (!values) return
    mutate(values, {
      onSuccess,
      onError: (err) => {
        if (err.field === 'username') form.setFieldError('username', err.message)
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && error.field !== 'username' && <FormAlert message={error.message} />}
      <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      <TextField label="Username" autoComplete="username" {...form.field('username')} />
      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Continue
      </Button>
    </form>
  )
}