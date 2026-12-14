import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { useSignIn } from '../hooks/use-sign-in'
import { useZodForm } from '../hooks/use-zod-form'
import { signInSchema } from '../../../lib/auth.schemas'
import { AuAlert, AuButton, AuField } from './au-ui'
import { ResendVerificationButton } from './resend-verification-button'

export function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useZodForm(signInSchema, { email: '', password: '' })
  const { mutate, isPending, error } = useSignIn()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <AuAlert message={error.message}>
          {/* Nem megerősített fiók: újraküldhető a levél */}
          {error.code === 'NOT_VERIFIED' && error.email && <ResendVerificationButton email={error.email} />}
        </AuAlert>
      )}
      <AuField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.field('email')} />
      <AuField
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        aside={<Link to="/forgot-password" className="au-link">Forgot password?</Link>}
        {...form.field('password')}
      />
      <AuButton type="submit" pending={isPending}>{isPending ? 'Throwing…' : 'Sign in'}</AuButton>
    </form>
  )
}
