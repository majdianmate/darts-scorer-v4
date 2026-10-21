// features/auth/components/sign-in-form.tsx
import type { FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { useSignIn } from '../hooks/use-sign-in'
import { useZodForm } from '../hooks/use-zod-form'
import { signInSchema } from '../schemas/auth.schemas'
import { FormAlert } from './form-alert'
import { PasswordField } from './password-field'
import { ResendVerificationButton } from './resend-verification-button'
import { TextField } from './text-field'
import { Link } from '@tanstack/react-router'

export function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useZodForm(signInSchema, { email: '', password: '' })
  const { mutate, isPending, error } = useSignIn()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <FormAlert message={error.message}>
          {/* Nem megerősített fiók: újraküldhető a levél */}
          {error.code === 'NOT_VERIFIED' && error.email && (
            <ResendVerificationButton email={error.email} />
          )}
        </FormAlert>
      )}

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        {...form.field('email')}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        {...form.field('password')}
      />

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sign in
      </Button>
      <div className="text-right">
        <Link to="/forgot-password" className="text-sm underline">
          Forgot password?
        </Link>
      </div>
    </form>
  )
}
