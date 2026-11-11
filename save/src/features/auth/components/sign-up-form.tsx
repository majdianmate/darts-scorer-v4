import type { FormEvent } from 'react'
import { useSignUp } from '../hooks/use-sign-up'
import { useZodForm } from '../hooks/use-zod-form'
import { signUpSchema } from '../schemas/auth.schemas'
import type { SignUpResult } from '../services/sign-up.service'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

export function SignUpForm({ onSuccess }: { onSuccess: (result: SignUpResult) => void }) {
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
    const values = form.validate()
    if (!values) return
    mutate(values, {
      onSuccess,
      // Foglalt email / username: a megfelelő mező alatt jelenik meg
      onError: (err) => err.field && form.setFieldError(err.field, err.message),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && !error.field && <FormAlert message={error.message} />}
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Full name" autoComplete="name" {...form.field('name')} />
        <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      </div>
      <TextField label="Username" autoComplete="username" autoCapitalize="none" spellCheck={false} {...form.field('username')} />
      <TextField label="Email" type="email" autoComplete="email" {...form.field('email')} />
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Password" type="password" autoComplete="new-password" {...form.field('password')} />
        <TextField label="Repeat password" type="password" autoComplete="new-password" {...form.field('confirmPassword')} />
      </div>
      <SubmitButton pending={isPending}>Create account</SubmitButton>
    </form>
  )
}
