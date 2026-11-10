import { useRef, type ChangeEvent } from 'react'
import { useRemoveAvatar } from '../hooks/use-remove-avatar'
import { useUploadAvatar } from '../hooks/use-upload-avatar'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { UserAvatar } from './user-avatar'

export function AvatarUploader({ profile }: { profile: UserType }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadAvatar()
  const remove = useRemoveAvatar()
  const busy = upload.isPending || remove.isPending
  const error = upload.error ?? remove.error

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // ugyanaz a fájl újra kiválasztható legyen
    if (file) upload.mutate(file)
  }

  return (
    <div className="space-y-3">
      {error && <FormAlert message={error.message} />}
      <div className="flex items-center gap-4">
        <UserAvatar user={profile} className="size-16" />
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleChange} />
        <button type="button" className="brut-sm brut-press rounded-xl bg-card font-bold h-9 px-4 text-sm" disabled={busy} onClick={() => inputRef.current?.click()}>
          {upload.isPending ? 'Uploading…' : 'Upload photo'}
        </button>
        {profile.image && (
          <button type="button" className="text-sm text-muted-foreground hover:text-foreground" disabled={busy} onClick={() => remove.mutate()}>
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
