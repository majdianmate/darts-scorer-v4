// features/auth/components/sign-up-form.tsx
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useSignUp } from '../hooks/use-sign-up'
import { useZodForm } from '../hooks/use-zod-form'
import { signUpSchema } from '../schemas/auth.schemas'
import type { SignUpResult } from '../services/sign-up-credentials.service'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'
import { TextField } from './text-field'

interface SignUpFormProps {
  onSuccess: (result: SignUpResult) => void
}

export function SignUpForm({ onSuccess }: SignUpFormProps) {
  const form = useZodForm(signUpSchema, {
    name: '',
    displayName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const { mutate, isPending, error } = useSignUp()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate() // zod
    if (!values) return

    mutate(values, {
      onSuccess,
      // Foglalt username/email: a mező alatt jelenik meg, nem a piros dobozban
      onError: (err) => {
        if (err.field) form.setFieldError(err.field, err.message)
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Minden más hiba (hálózat, rate limit, stb.) */}
      {error && !error.field && <FormAlert message={error.message} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" {...form.field('name')} />
        <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      </div>
      <TextField label="Username" autoComplete="username" {...form.field('username')} />
      <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
      <PasswordField label="Password" autoComplete="new-password" {...form.field('password')} />
      <PasswordField
        label="Repeat password"
        autoComplete="new-password"
        {...form.field('confirmPassword')}
      />

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Create account
      </Button>
    </form>
  )
}