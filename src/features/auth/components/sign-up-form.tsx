import type { FormEvent } from 'react'
import { ArrowLeft, Mail, Tag, User } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useSignUp } from '../hooks/use-sign-up'
import { useUsernameAvailability } from '../hooks/use-username-availability'
import { useZodForm } from '../hooks/use-zod-form'
import { signUpAccountSchema, signUpProfileSchema, signUpSchema } from '../schemas/auth.schemas'
import type { SignUpResult } from '../services/sign-up.service'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'
import { UsernameField } from './username-field'

export type SignUpStep = 1 | 2

interface SignUpFormProps {
  step: SignUpStep
  onStepChange: (step: SignUpStep) => void
  onSuccess: (result: SignUpResult) => void
}

/**
 * Kétlépéses regisztráció: 1) fiók (email + jelszó), 2) profil (név, username).
 * Mindkét lépés értéke megmarad, a végén EGY hívással megy el a service-nek.
 */
export function SignUpForm({ step, onStepChange, onSuccess }: SignUpFormProps) {
  const account = useZodForm(signUpAccountSchema, { email: '', password: '', confirmPassword: '' })
  const profile = useZodForm(signUpProfileSchema, { name: '', displayName: '', username: '' })
  const usernameStatus = useUsernameAvailability(profile.values.username)
  const { mutate, isPending, error } = useSignUp()

  const handleNext = (e: FormEvent) => {
    e.preventDefault()
    if (account.validate()) onStepChange(2)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const profileValues = profile.validate()
    if (!profileValues) return

    if (usernameStatus === 'taken') {
      profile.setFieldError('username', 'This username is already taken.')
      return
    }

    const parsed = signUpSchema.safeParse({ ...account.values, ...profileValues })
    if (!parsed.success) {
      // Elvileg nem fordulhat elő, de ha az 1. lépés adata érvénytelen, visszaviszünk oda
      account.validate()
      onStepChange(1)
      return
    }

    mutate(parsed.data, {
      onSuccess,
      onError: (err) => {
        if (err.field === 'email') {
          account.setFieldError('email', err.message)
          onStepChange(1)
        } else if (err.field === 'username') {
          profile.setFieldError('username', err.message)
        }
      },
    })
  }

  if (step === 1) {
    return (
      <form onSubmit={handleNext} noValidate className="space-y-5">
        <TextField label="Email" type="email" icon={Mail} autoComplete="email" {...account.field('email')} />
        <PasswordField label="Password" autoComplete="new-password" showStrength {...account.field('password')} />
        <PasswordField label="Repeat password" autoComplete="new-password" {...account.field('confirmPassword')} />
        <SubmitButton>Continue</SubmitButton>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && !error.field && <FormAlert message={error.message} />}

      <TextField label="Full name" icon={User} autoComplete="name" {...profile.field('name')} />
      <TextField label="Display name" icon={Tag} autoComplete="nickname" hint="This is what other players see" {...profile.field('displayName')} />
      <UsernameField label="Username" autoComplete="username" status={usernameStatus} {...profile.field('username')} />

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="glass-pill h-12 gap-2 rounded-full px-5"
          disabled={isPending}
          onClick={() => onStepChange(1)}
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          Back
        </Button>
        <SubmitButton pending={isPending} className="flex-1">
          Create account
        </SubmitButton>
      </div>
    </form>
  )
}
