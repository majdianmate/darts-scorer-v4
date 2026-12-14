import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { ImagePlus, Lock, Trash2 } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useRemoveAvatar } from '../../hooks/use-remove-avatar'
import { useUpdateProfile } from '../../hooks/use-update-profile'
import { useUploadAvatar } from '../../hooks/use-upload-avatar'
import { profileSchema } from '../../../../lib/auth.schemas'
import type { UserType } from '#/lib/auth.types'
import { FormAlert } from '../form-alert'
import { PlayerAvatar } from '#/features/shop/components/player-avatar'
import { Field, Panel, Stamp, btn, inputClass, smallLabel } from './layout'
import { PlayerCard } from './player-card'
import { UnsavedBar } from './unsaved-bar'

export function ProfileSection({ profile }: { profile: UserType }) {
  const [name, setName] = useState(profile.name)
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [errors, setErrors] = useState<{ name?: string; displayName?: string }>({})
  const [saved, setSaved] = useState(false)
  const update = useUpdateProfile()

  const dirty = name.trim() !== profile.name || displayName.trim() !== profile.displayName

  const reset = () => { setName(profile.name); setDisplayName(profile.displayName); setErrors({}) }
  const save = () => {
    const parsed = profileSchema.safeParse({ name, displayName })
    if (!parsed.success) {
      const next: typeof errors = {}
      for (const i of parsed.error.issues) { const k = i.path[0] as 'name' | 'displayName'; next[k] ??= i.message }
      setErrors(next)
      return
    }
    setErrors({})
    setSaved(false)
    update.mutate(parsed.data, { onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 3000) } })
  }

  return (
    <>
      <Panel className="p-5 md:p-6">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0 space-y-6">
            <AvatarBlock profile={profile} />
            {update.error && <FormAlert message={update.error.message} />}
            <form className="grid gap-5 sm:grid-cols-2" noValidate onSubmit={(e) => { e.preventDefault(); save() }}>
              <Field label="Full name" error={errors.name}>
                <input className={inputClass(!!errors.name)} value={name} autoComplete="name" onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} />
              </Field>
              <Field label="Display name" hint="Shown on scoreboards." error={errors.displayName}>
                <input className={inputClass(!!errors.displayName)} value={displayName} autoComplete="nickname" onChange={(e) => { setDisplayName(e.target.value); setErrors((x) => ({ ...x, displayName: undefined })) }} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Username" hint="Friends find you with this. It can't be changed yet.">
                  <span className="flex h-12 border-[3px] border-[var(--st-ink)] bg-muted/60">
                    <span className="st-mono grid w-11 place-items-center border-r-[3px] border-[var(--st-ink)] bg-muted font-bold">@</span>
                    <span className="st-mono flex flex-1 items-center px-3 font-semibold">{profile.username}</span>
                    <span className="grid w-11 place-items-center text-muted-foreground"><Lock className="size-4" strokeWidth={2.5} aria-label="Locked" /></span>
                  </span>
                </Field>
              </div>
            </form>
            {saved && !dirty && <Stamp tone="deep">✓ Saved</Stamp>}
          </div>
          <div>
            <p className={cn(smallLabel, 'mb-4 text-center')}>Live preview</p>
            <PlayerCard profile={profile} name={name} displayName={displayName} />
          </div>
        </div>
      </Panel>
      <UnsavedBar show={dirty} pending={update.isPending} onReset={reset} onSave={save} />
    </>
  )
}

function AvatarBlock({ profile }: { profile: UserType }) {
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadAvatar()
  const remove = useRemoveAvatar()
  const [over, setOver] = useState(false)
  const busy = upload.isPending || remove.isPending
  const error = upload.error ?? remove.error

  const send = (file?: File) => { if (file) upload.mutate(file) }
  const onChange = (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ''; send(f) }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); if (!busy) send(e.dataTransfer.files[0]) }

  return (
    <div className="space-y-3">
      <p className={smallLabel}>Profile picture</p>
      {error && <FormAlert message={error.message} />}
      <div className="flex flex-wrap items-stretch gap-5">
        <div className="flex flex-col items-center gap-3">
          <PlayerAvatar name={profile.displayName} image={profile.image} userId={profile.id} shape="circle" size={96} border={3} className="shadow-[var(--st-hard-sm)]" fallbackClassName="bg-primary text-2xl text-primary-foreground" />
          <button type="button" className={btn('primary', 'sm')} disabled={busy} onClick={() => input.current?.click()}><ImagePlus className="size-3.5" strokeWidth={3} /> {upload.isPending ? 'Uploading…' : 'Upload'}</button>
          <button type="button" className={btn('plain', 'sm')} disabled={busy || !profile.image} onClick={() => remove.mutate()}><Trash2 className="size-3.5" strokeWidth={3} /> Remove</button>
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onChange} />
        <button type="button" disabled={busy}
          onClick={() => input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={onDrop}
          className={cn('st-focus st-hatch relative grid min-h-36 min-w-48 flex-1 place-items-center border-[3px] border-dashed border-[var(--st-ink)] p-4 text-center transition-colors', over && 'bg-primary/30')}>
          {upload.isPending ? (
            <span className="st-display flex items-center gap-3 text-lg"><span className="st-spin inline-block">✦</span> Uploading…</span>
          ) : (
            <span>
              <span className="st-display block text-xl">{over ? 'Drop it!' : 'Drag & drop'}</span>
              <span className="st-mono mt-1 block text-[10px] text-muted-foreground">or click to browse · PNG, JPG, WEBP · max 5 MB</span>
            </span>
          )}
        </button>
      </div>
    </div>
  )
}
