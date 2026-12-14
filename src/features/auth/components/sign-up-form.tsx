import { useState, type FormEvent } from 'react'
import { useSignUp } from '../hooks/use-sign-up'
import { useZodForm } from '../hooks/use-zod-form'
import { signUpAccountSchema } from '../../../lib/auth.schemas'
import type { SignUpResult } from '../services/sign-up.service'
import { AuAlert, AuButton, AuCheckbox, AuField, PasswordStrength } from './au-ui'

export function SignUpForm({ onSuccess }: { onSuccess: (result: SignUpResult) => void }) {
  const form = useZodForm(signUpAccountSchema, { email: '', password: '', confirmPassword: '' })
  const [terms, setTerms] = useState(false)
  const [termsError, setTermsError] = useState<string>()
  const { mutate, isPending, error } = useSignUp()

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (!terms) setTermsError('Accept the terms to continue')
    if (!values || !terms) return
    mutate(values, {
      onSuccess,
      // Foglalt email: a mező alatt jelenik meg
      onError: (err) => err.field === 'email' && form.setFieldError('email', err.message),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && !error.field && <AuAlert message={error.message} />}
      <AuField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.field('email')} />
      <AuField label="Password" type="password" autoComplete="new-password" placeholder="Make it a treble" {...form.field('password')} />
      <PasswordStrength value={form.values.password} />
      <AuField label="Confirm password" type="password" autoComplete="new-password" placeholder="Once more" {...form.field('confirmPassword')} />
      <AuCheckbox checked={terms} error={termsError} onChange={(v) => { setTerms(v); setTermsError(undefined) }}>
        I accept the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>
      </AuCheckbox>
      <AuButton type="submit" pending={isPending}>{isPending ? 'Creating…' : 'Create account'}</AuButton>
    </form>
  )
}
