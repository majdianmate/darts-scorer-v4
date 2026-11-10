import type { FormEvent } from 'react'
import { useCompleteOnboarding } from '../hooks/use-complete-onboarding'
import { useZodForm } from '../hooks/use-zod-form'
import { onboardingSchema } from '../schemas/auth.schemas'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

export function OnboardingForm({ profile, onSuccess }: { profile: UserType; onSuccess: () => void }) {
  // Előtöltve a Google-ból jövő, generált értékekkel
  const form = useZodForm(onboardingSchema, { displayName: profile.displayName, username: profile.username })
  const { mutate, isPending, error } = useCompleteOnboarding()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (!values) return
    mutate(values, {
      onSuccess,
      onError: (err) => err.field === 'username' && form.setFieldError('username', err.message),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && error.field !== 'username' && <FormAlert message={error.message} />}
      <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      <TextField label="Username" autoComplete="username" autoCapitalize="none" spellCheck={false} {...form.field('username')} />
      <SubmitButton pending={isPending}>Continue</SubmitButton>
    </form>
  )
}
