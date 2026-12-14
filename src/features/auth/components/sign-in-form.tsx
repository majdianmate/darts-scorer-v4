import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { PasswordField } from '#/components/form/password-field'
import { TextField } from '#/components/form/text-field'
import { useZodForm } from '#/hooks/use-zod-form'
import { signIn } from '../../auth.api'
import { AuthError } from '../errors/auth-error'
import { signInSchema } from '../lib/schemas'
import { ResendVerificationButton } from './resend-verification-button'

/** Belépés e-mail + jelszóval. Siker után az `onSuccess`-t hívja (az oldal dönti el, hova menjen tovább). */
export function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  // Ha az e-mail még nincs megerősítve, felkínáljuk az újraküldést.
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)

  const form = useZodForm(signInSchema, {
    defaultValues: { email: '', password: '' },
    onSubmit: async (values) => {
      setUnverifiedEmail(null)
      try {
        await signIn(values)
      } catch (error) {
        if (AuthError.is(error) && error.code === 'NOT_VERIFIED') setUnverifiedEmail(values.email)
        throw error
      }
      onSuccess()
    },
  })

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <FormError message={form.formError}>{unverifiedEmail && <ResendVerificationButton email={unverifiedEmail} />}</FormError>
      <TextField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.register('email')} error={form.errors.email} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        placeholder="••••••••"
        aside={
          <Link to="/forgot-password" className="au-link">
            Forgot password?
          </Link>
        }
        {...form.register('password')}
        error={form.errors.password}
      />
      <Button type="submit" loading={form.submitting}>
        {form.submitting ? 'Throwing…' : 'Sign in'}
      </Button>
    </form>
  )
}