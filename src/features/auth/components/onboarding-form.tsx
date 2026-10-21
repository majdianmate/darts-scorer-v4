import type { FormEvent } from 'react'
import { Tag } from 'lucide-react'
import { useCompleteOnboarding } from '../hooks/use-complete-onboarding'
import { useUsernameAvailability } from '../hooks/use-username-availability'
import { useZodForm } from '../hooks/use-zod-form'
import { onboardingSchema } from '../schemas/auth.schemas'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'
import { UsernameField } from './username-field'

interface OnboardingFormProps {
  profile: UserType
  onSuccess: () => void
}

export function OnboardingForm({ profile, onSuccess }: OnboardingFormProps) {
  // Előtöltve a Google-ból jövő, generált értékekkel
  const form = useZodForm(onboardingSchema, { displayName: profile.displayName, username: profile.username })
  const usernameStatus = useUsernameAvailability(form.values.username, profile.username)
  const { mutate, isPending, error } = useCompleteOnboarding()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (!values) return
    if (usernameStatus === 'taken') {
      form.setFieldError('username', 'This username is already taken.')
      return
    }
    mutate(values, {
      onSuccess,
      onError: (err) => {
        if (err.field === 'username') form.setFieldError('username', err.message)
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && error.field !== 'username' && <FormAlert message={error.message} />}
      <TextField label="Display name" icon={Tag} autoComplete="nickname" hint="This is what other players see" {...form.field('displayName')} />
      <UsernameField label="Username" autoComplete="username" status={usernameStatus} {...form.field('username')} />
      <SubmitButton pending={isPending}>Continue</SubmitButton>
    </form>
  )
}
