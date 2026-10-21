import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { Mail } from 'lucide-react'
import { useSignIn } from '../hooks/use-sign-in'
import { useZodForm } from '../hooks/use-zod-form'
import { signInSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'
import { ResendVerificationButton } from './resend-verification-button'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

export function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useZodForm(signInSchema, { email: '', password: '' })
  const { mutate, isPending, error } = useSignIn()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && (
        <FormAlert message={error.message}>
          {/* Nem megerősített fiók: újraküldhető a levél */}
          {error.code === 'NOT_VERIFIED' && error.email && <ResendVerificationButton email={error.email} />}
        </FormAlert>
      )}

      <TextField label="Email" type="email" icon={Mail} autoComplete="email" {...form.field('email')} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        labelAction={
          <Link to="/forgot-password" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        }
        {...form.field('password')}
      />

      <SubmitButton pending={isPending}>Sign in</SubmitButton>
    </form>
  )
}
