import { Button } from '#/components/button'
import { FormError } from '#/components/form/field'
import { TextField } from '#/components/form/text-field'
import { useZodForm } from '#/hooks/use-zod-form'
import { requestPasswordReset } from '../../auth.api'
import { forgotPasswordSchema } from '../lib/schemas'

/** E-mail megadása a jelszó-visszaállító levélhez. Siker után az `onSuccess`-t hívja az e-mail-címmel. */
export function ForgotPasswordForm({ onSuccess }: { onSuccess: (email: string) => void }) {
  const form = useZodForm(forgotPasswordSchema, {
    defaultValues: { email: '' },
    onSubmit: async (values) => {
      await requestPasswordReset(values)
      onSuccess(values.email)
    },
  })

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <FormError message={form.formError} />
      <TextField label="Email" type="email" autoComplete="email" placeholder="you@darts.gg" {...form.register('email')} error={form.errors.email} />
      <Button type="submit" loading={form.submitting}>
        {form.submitting ? 'Sending…' : 'Send reset link'}
      </Button>
    </form>
  )
}