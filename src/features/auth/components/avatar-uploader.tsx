import { useRef, useState, type ChangeEvent } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { useRemoveAvatar } from '../hooks/use-remove-avatar'
import { useUploadAvatar } from '../hooks/use-upload-avatar'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'
import { UserAvatar } from './user-avatar'

export function AvatarUploader({ profile }: { profile: UserType }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const upload = useUploadAvatar()
  const remove = useRemoveAvatar()

  const busy = upload.isPending || remove.isPending
  const error = upload.error ?? remove.error

  const send = (file: File | undefined) => {
    if (!file) return
    remove.reset()
    upload.mutate(file, { onSuccess: () => toast.success('Profile picture updated') })
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // ugyanaz a fájl újra kiválasztható legyen
    send(file)
  }

  return (
    <div className="space-y-4">
      {error && <FormAlert message={error.message} />}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!busy) send(e.dataTransfer.files[0])
        }}
        className={cn(
          'flex flex-col items-start gap-5 rounded-2xl border border-dashed border-foreground/20 p-4 transition-colors sm:flex-row sm:items-center',
          dragging && 'border-tint bg-tint/10',
        )}
      >
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          aria-label="Change profile picture"
          className="group relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <UserAvatar user={profile} className="h-24 w-24 text-3xl" />
          <span
            className={cn(
              'absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white transition-opacity',
              busy ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100',
            )}
          >
            {upload.isPending ? <Loader2 aria-hidden className="h-6 w-6 animate-spin" /> : <Camera aria-hidden className="h-6 w-6" />}
          </span>
        </button>

        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleChange}
          />
          <p className="text-sm font-medium">Drop an image here or click the picture</p>
          <p className="text-sm text-muted-foreground">JPG, PNG or WebP. It will be cropped to a square.</p>
          {profile.image && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-3 gap-2 text-muted-foreground"
              disabled={busy}
              onClick={() => {
                upload.reset()
                remove.mutate(undefined, { onSuccess: () => toast.success('Picture removed') })
              }}
            >
              {remove.isPending && <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" />}
              Remove picture
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
