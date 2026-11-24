import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Check, ImagePlus, Plus, Trash2, UserPlus, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useCreateClub } from '../hooks/use-create-club'
import { useUpdateClub } from '../hooks/use-update-club'
import { assertBannerFile } from '../services/banner.service'
import { CLUB_COLORS, DEFAULT_CLUB_COLOR, onColor } from '../lib/colors'
import type { Club } from '../types/club.types'
import { ClubBanner } from './club-banner'
import { UserPicker, type PickedUser } from './user-picker'
import { Sheet, SheetHeader } from './sheet'

const MAX_GUESTS = 10

interface Props { open: boolean; onClose: () => void; /** Ha meg van adva: szerkesztés, különben létrehozás. */ club?: Club | null }

export function ClubSheet({ open, onClose, club }: Props) {
  return (
    <Sheet open={open} onClose={onClose} label={club ? 'Edit club' : 'New club'} widthClass="max-w-3xl">
      <SheetHeader title={club ? 'Edit club' : 'New club'} onClose={onClose} tone={club ? 'bg-warning' : 'bg-primary'} />
      {/* key: új űrlap-állapot minden megnyitáskor / más klubnál */}
      {open && <Form key={club?.id ?? 'new'} club={club ?? null} onClose={onClose} />}
    </Sheet>
  )
}

function Form({ club, onClose }: { club: Club | null; onClose: () => void }) {
  const editing = !!club
  const create = useCreateClub()
  const update = useUpdateClub()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(club?.name ?? '')
  const [color, setColor] = useState<string>(club?.color ?? DEFAULT_CLUB_COLOR)
  // banner: undefined = nem változott, File = csere, null = törlés
  const [banner, setBanner] = useState<File | null | undefined>(undefined)
  const [bannerError, setBannerError] = useState<string | null>(null)
  const [picked, setPicked] = useState<Map<string, PickedUser>>(new Map())
  const [guests, setGuests] = useState<string[]>([])
  const [guestDraft, setGuestDraft] = useState('')

  // Az URL-t az effectben hozzuk létre és ugyanott vonjuk vissza (StrictMode-ban a useMemo + cleanup párosa
  // visszavont URL-t hagyna, és üres lenne az előnézet).
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!(banner instanceof File)) { setObjectUrl(null); return }
    const url = URL.createObjectURL(banner)
    setObjectUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [banner])
  const previewBanner = banner === undefined ? club?.banner ?? null : objectUrl

  const trimmed = name.trim()
  const nameOk = trimmed.length >= 2 && trimmed.length <= 40
  const dirty = !editing || trimmed !== club!.name || color !== club!.color || banner !== undefined
  const pending = create.isPending || update.isPending
  const error = (editing ? update.error : create.error)?.message ?? null

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try { assertBannerFile(file); setBannerError(null); setBanner(file) }
    catch (e) { setBannerError(e instanceof Error ? e.message : 'Invalid image') }
    if (fileRef.current) fileRef.current.value = ''
  }

  const addGuest = () => {
    const g = guestDraft.trim()
    if (!g || guests.length >= MAX_GUESTS || guests.some((x) => x.toLowerCase() === g.toLowerCase())) return
    setGuests([...guests, g]); setGuestDraft('')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameOk || !dirty || pending) return
    if (editing) {
      update.mutate(
        { id: club!.id, ...(trimmed !== club!.name && { name: trimmed }), ...(color !== club!.color && { color }), ...(banner !== undefined && { banner }) },
        { onSuccess: () => { toast.success('Club updated'); onClose() } },
      )
    } else {
      create.mutate(
        { name: trimmed, color, banner: banner ?? null, userIds: [...picked.keys()], guestNames: guests },
        {
          onSuccess: (r) => {
            toast.success(`${trimmed} is live`)
            if (r.bannerFailed) toast.warning(`Club created, but the banner upload failed: ${r.bannerError ?? 'unknown error'}`, { duration: 12000 })
            if (r.failedGuests.length) toast.warning(`Couldn't add guests: ${r.failedGuests.join(', ')}`)
            onClose()
          },
        },
      )
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8 p-5 md:p-8">
      {/* Élő előnézet */}
      <section aria-label="Preview" className="cl-brut overflow-hidden bg-card">
        <ClubBanner color={color} banner={previewBanner} name={trimmed} className="aspect-[3/1] border-b-[3px] border-foreground" />
        <div className="flex items-center justify-between gap-3 p-4">
          <p className="cl-display truncate text-3xl">{trimmed || 'Club name'}</p>
          <span className="cl-brut-sm px-3 py-1 text-xs font-black uppercase" style={{ background: color, color: onColor(color) }}>Preview</span>
        </div>
      </section>

      <Field label="Name" hint={`${trimmed.length}/40`}>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required autoFocus placeholder="THE TRIPLE TWENTIES"
          className="cl-brut-sm w-full bg-card px-4 py-3 text-xl font-black uppercase placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/40" />
      </Field>

      <Field label="Banner" hint="3:1, cropped automatically · max 5 MB">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/webp,image/jpeg,image/png" className="sr-only" id="club-banner-input" onChange={(e) => onFile(e.target.files?.[0])} />
          <label htmlFor="club-banner-input" className="cl-brut-sm cl-press inline-flex cursor-pointer items-center gap-2 bg-card px-4 py-2.5 font-black uppercase">
            <ImagePlus className="size-5" strokeWidth={3} /> {previewBanner ? 'Replace' : 'Upload'}
          </label>
          {previewBanner && (
            <button type="button" onClick={() => setBanner(editing && club!.banner ? null : undefined)}
              className="cl-brut-sm cl-press inline-flex items-center gap-2 bg-card px-4 py-2.5 font-black uppercase">
              <Trash2 className="size-5" strokeWidth={3} /> Remove
            </button>
          )}
        </div>
        {bannerError && <p role="alert" className="mt-2 text-sm font-bold text-destructive">{bannerError}</p>}
      </Field>

      <Field label="Color">
        <div role="radiogroup" aria-label="Club color" className="flex flex-wrap gap-3">
          {CLUB_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)}
              className={cn('cl-brut-sm cl-press grid size-11 place-items-center', color === c && 'ring-4 ring-primary ring-offset-2 ring-offset-background')} style={{ background: c, color: onColor(c) }}>
              {color === c && <Check className="size-5" strokeWidth={4} />}
            </button>
          ))}
        </div>
      </Field>

      {!editing && (
        <>
          <Field label="Invite players" hint={picked.size ? `${picked.size} selected` : 'optional'}>
            <UserPicker selected={picked} onChange={setPicked} />
          </Field>

          <Field label="Guests" hint="players without an account — they get a join code">
            <div className="flex gap-2">
              <input value={guestDraft} onChange={(e) => setGuestDraft(e.target.value)} maxLength={40} placeholder="Guest name" aria-label="Guest name"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addGuest() } }}
                className="cl-brut-sm min-w-0 flex-1 bg-card px-4 py-2.5 font-bold focus:outline-none focus:ring-4 focus:ring-primary/40" />
              <button type="button" onClick={addGuest} disabled={!guestDraft.trim() || guests.length >= MAX_GUESTS} className="cl-brut-sm cl-press inline-flex items-center gap-2 bg-primary px-4 font-black uppercase text-primary-foreground">
                <UserPlus className="size-5" strokeWidth={3} /> Add
              </button>
            </div>
            {guests.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {guests.map((g) => (
                  <li key={g} className="cl-brut-sm flex items-center gap-2 border-dashed bg-card py-1 pl-3 pr-1 font-bold">
                    {g}
                    <button type="button" onClick={() => setGuests(guests.filter((x) => x !== g))} aria-label={`Remove ${g}`} className="grid size-7 place-items-center hover:bg-muted"><X className="size-4" strokeWidth={3} /></button>
                  </li>
                ))}
              </ul>
            )}
          </Field>
        </>
      )}

      {error && <FormAlert message={error} />}

      <div className="sticky bottom-0 -mx-5 flex gap-3 border-t-[3px] border-foreground bg-background px-5 py-4 md:-mx-8 md:px-8">
        <button type="button" onClick={onClose} className="cl-brut-sm cl-press bg-card px-6 py-3 text-lg font-black uppercase">Cancel</button>
        <button type="submit" disabled={!nameOk || !dirty || pending} className="cl-brut cl-press flex flex-1 items-center justify-center gap-2 bg-primary py-3 text-xl font-black uppercase text-primary-foreground">
          {pending ? <span className="cl-spin size-5 rounded-full border-[3px] border-current border-t-transparent" /> : editing ? <Check className="size-5" strokeWidth={4} /> : <Plus className="size-5" strokeWidth={4} />}
          {editing ? 'Save' : 'Create club'}
        </button>
      </div>
    </form>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="cl-display text-lg">{label}</span>
        {hint && <span className="text-xs font-bold text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  )
}