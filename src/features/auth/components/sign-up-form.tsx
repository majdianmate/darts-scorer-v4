import { Button } from '#/components/button'
import { CheckboxField } from '#/components/form/checkbox-field'
import { FormError } from '#/components/form/field'
import { PasswordField } from '#/components/form/password-field'
import { PasswordStrength } from '#/components/form/password-strength'
import { TextField } from '#/components/form/text-field'
import { useZodForm } from '#/hooks/use-zod-form'
import { signUp, type SignUpResult } from '../../auth.api'
import { signUpSchema } from '../lib/schemas'

/** Regisztráció e-mail + jelszóval. Siker után az `onSuccess`-t hívja. A foglalt e-mail hibája az e-mail mező alatt jelenik meg. */
export function SignUpForm({ onSuccess }: { onSuccess: (result: SignUpResult) => void }) {
  const form = useZodForm(signUpSchema, {
    defaultValues: { email: '', password: '', confirmPassword: '', terms: false },
    onSubmit: async (values) => onSuccess(await signUp(values)),
  })

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <FormError message={form.formError} />
      <TextField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.register('email')} error={form.errors.email} />
      <PasswordField label="Password" autoComplete="new-password" placeholder="Make it a treble" {...form.register('password')} error={form.errors.password} />
      <PasswordStrength value={form.values.password} />
      <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Once more" {...form.register('confirmPassword')} error={form.errors.confirmPassword} />
      <CheckboxField checked={form.values.terms} error={form.errors.terms} onChange={(v) => form.setValue('terms', v)}>
        I accept the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>
      </CheckboxField>
      <Button type="submit" loading={form.submitting}>
        {form.submitting ? 'Creating…' : 'Create account'}
      </Button>
    </form>
  )
}