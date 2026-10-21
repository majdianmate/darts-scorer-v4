import type { FormEvent } from 'react'
import { Tag, User } from 'lucide-react'
import { toast } from 'sonner'
import { useUpdateProfile } from '../hooks/use-update-profile'
import { useZodForm } from '../hooks/use-zod-form'
import { profileSchema } from '../schemas/auth.schemas'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { SubmitButton } from './submit-button'
import { TextField } from './text-field'

export function ProfileForm({ profile }: { profile: UserType }) {
  const form = useZodForm(profileSchema, { name: profile.name, displayName: profile.displayName })
  const { mutate, isPending, error } = useUpdateProfile()

  // Csak akkor aktív a mentés, ha tényleg változott valami
  const dirty =
    form.values.name.trim() !== profile.name || form.values.displayName.trim() !== profile.displayName

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const values = form.validate()
    if (values) mutate(values, { onSuccess: () => toast.success('Profile saved') })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && <FormAlert message={error.message} />}
      <TextField label="Full name" icon={User} autoComplete="name" {...form.field('name')} />
      <TextField label="Display name" icon={Tag} autoComplete="nickname" {...form.field('displayName')} />
      <SubmitButton pending={isPending} disabled={!dirty} className="w-auto px-6">
        Save changes
      </SubmitButton>
    </form>
  )
}
