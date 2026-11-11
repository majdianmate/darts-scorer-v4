import { useEffect, useState } from 'react'
import { Lock, LockOpen, ShieldAlert, Trash2, User, Image, Users, Shield } from 'lucide-react'
import { useDeleteAccount } from '../../hooks/use-delete-account'
import type { UserType } from '../../types/user.types'
import { FormAlert } from '../form-alert'
import { Modal } from './modal'
import { btn, smallLabel, inputClass } from './layout'
import { cn } from '#/lib/utils'

const LOSSES = [
  { icon: User, label: 'Your profile & player card' },
  { icon: Image, label: 'Your profile picture' },
  { icon: Users, label: 'All friends & requests' },
  { icon: Shield, label: 'Every club membership' },
]

export function DangerSection({ profile }: { profile: UserType }) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const del = useDeleteAccount()
  const match = typed === profile.username

  useEffect(() => { if (!open) { const t = setTimeout(() => { setTyped(''); del.reset() }, 250); return () => clearTimeout(t) } }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="st-hazard border-[3px] border-[var(--st-ink)] p-2 shadow-[var(--st-hard-lg)]">
        <div className="border-[3px] border-[var(--st-ink)] bg-card">
          <div className="st-label flex items-center gap-2 bg-destructive px-3 py-2 text-[10px] text-white"><ShieldAlert className="size-4" strokeWidth={2.5} /> Restricted area</div>
          <div className="flex flex-wrap items-center justify-between gap-5 p-5">
            <div className="min-w-0">
              <p className="st-display text-2xl text-destructive">Delete account</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">Permanently removes your profile, picture, friends and club memberships.</p>
            </div>
            <button type="button" className={btn('danger')} onClick={() => setOpen(true)}><Trash2 className="size-4" strokeWidth={3} /> Delete account</button>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => !del.isPending && setOpen(false)} title="Delete account">
        <h3 className="st-display pr-12 text-3xl leading-none text-destructive">Delete account?</h3>
        <p className="st-mono mt-3 text-[11px] text-muted-foreground">This is permanent. These get wiped right away:</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {LOSSES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 border-2 border-[var(--st-ink)] bg-muted/60 px-2.5 py-2 text-xs font-bold"><Icon className="size-4 shrink-0 text-destructive" strokeWidth={2.5} /> {label}</li>
          ))}
        </ul>
        {del.error && <div className="mt-4"><FormAlert message={del.error.message} /></div>}
        <label className="mt-5 block space-y-2">
          <span className={smallLabel}>Type your username to confirm</span>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" placeholder={profile.username} aria-label="Confirm username" className={cn(inputClass(), 'st-mono')} />
          <span className="st-mono block text-[11px] text-muted-foreground">Type <code className="bg-muted px-1 font-bold text-foreground">{profile.username}</code> exactly.</span>
        </label>
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button type="button" className={btn('plain')} disabled={del.isPending} onClick={() => setOpen(false)}>Cancel</button>
          <button type="button" className={btn('danger')} disabled={!match || del.isPending} onClick={() => del.mutate()}>
            {match ? <LockOpen className="st-pop size-4" strokeWidth={3} /> : <Lock className="size-4" strokeWidth={3} />} {del.isPending ? 'Deleting…' : 'Delete forever'}
          </button>
        </div>
      </Modal>
    </>
  )
}
