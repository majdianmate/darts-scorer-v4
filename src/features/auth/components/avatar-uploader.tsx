// features/auth/components/avatar-uploader.tsx
import { useRef, type ChangeEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { useRemoveAvatar } from '../hooks/use-remove-avatar'
import { useUploadAvatar } from '../hooks/use-upload-avatar'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { UserAvatar } from './user-avatar'

export function AvatarUploader({ profile }: { profile: UserType }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const upload = useUploadAvatar()
  const remove = useRemoveAvatar()

  const isBusy = upload.isPending || remove.isPending
  const error = upload.error ?? remove.error

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // ugyanaz a fájl újra kiválasztható legyen
    if (!file) return
    remove.reset()
    upload.mutate(file, { onSuccess: () => toast.success('Profile picture updated') })
  }

  return (
    <div className="space-y-3">
      {error && <FormAlert message={error.message} />}

      <div className="flex items-center gap-4">
        <UserAvatar user={profile} className="h-20 w-20 text-xl" />

        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleChange}
          />
          <Button type="button" variant="outline" disabled={isBusy} onClick={() => inputRef.current?.click()}>
            {upload.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {profile.image ? 'Change picture' : 'Upload picture'}
          </Button>

          {profile.image && (
            <Button
              type="button"
              variant="ghost"
              disabled={isBusy}
              onClick={() => {
                upload.reset()
                remove.mutate(undefined, { onSuccess: () => toast.success('Picture removed') })
              }}
            >
              {remove.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Remove
            </Button>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">JPG, PNG or WebP. It will be cropped to a square.</p>
    </div>
  )
}