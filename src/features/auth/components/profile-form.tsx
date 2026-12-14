import { useState, type FormEvent } from 'react'
import { useUpdateProfile } from '../hooks/use-update-profile'
import { useZodForm } from '../hooks/use-zod-form'
import { profileSchema } from '../../../lib/auth.schemas'
import type { UserType } from '#/lib/auth.types'
import { FormAlert } from './form-alert'
import { SubmitButton } from '../../../components/submit-button'
import { TextField } from './text-field'

export function ProfileForm({ profile }: { profile: UserType }) {
  const form = useZodForm(profileSchema, { name: profile.name, displayName: profile.displayName })
  const { mutate, isPending, error } = useUpdateProfile()
  const [saved, setSaved] = useState(false)

  const dirty = form.values.name.trim() !== profile.name || form.values.displayName.trim() !== profile.displayName

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setSaved(false)
    const values = form.validate()
    if (values) mutate(values, { onSuccess: () => setSaved(true) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <FormAlert message={error.message} />}
      <TextField label="Full name" autoComplete="name" {...form.field('name')} />
      <TextField label="Display name" autoComplete="nickname" {...form.field('displayName')} />
      <div className="flex items-center gap-4">
        <SubmitButton pending={isPending} disabled={!dirty} className="w-auto">
          Save changes
        </SubmitButton>
        {saved && !dirty && <span className="text-sm text-muted-foreground">Saved</span>}
      </div>
    </form>
  )
}
