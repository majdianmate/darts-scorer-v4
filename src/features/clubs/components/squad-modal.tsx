import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Trash2, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { FormAlert } from '#/features/auth/components/form-alert'
import { useCreateSquad, useRemoveSquad, useUpdateSquad } from '../hooks/use-club-mutations'
import { CLUB_COLORS, initials, onColor } from '../lib/colors'
import { SQUAD_ICONS, type ClubMember, type ClubSquad, type SquadIcon as Icon } from '../types/club.types'
import { Modal } from './sheet'
import { SquadIcon } from './squad-icon'

interface Props { open: boolean; onClose: () => void; clubId: string; members: ClubMember[]; squad?: ClubSquad | null }

export function SquadModal({ open, onClose, clubId, members, squad }: Props) {
  return (
    <Modal open={open} onClose={onClose} label={squad ? 'Edit squad' : 'New squad'}>
      {open && <Form key={squad?.id ?? 'new'} clubId={clubId} members={members} squad={squad ?? null} onClose={onClose} />}
    </Modal>
  )
}

function Form({ clubId, members, squad, onClose }: { clubId: string; members: ClubMember[]; squad: ClubSquad | null; onClose: () => void }) {
  const editing = !!squad
  const create = useCreateSquad()
  const update = useUpdateSquad()
  const remove = useRemoveSquad()
  const [name, setName] = useState(squad?.name ?? '')
  const [color, setColor] = useState<string>(squad?.color ?? CLUB_COLORS[2])
  const [icon, setIcon] = useState<Icon | null>(squad?.icon ?? 'dart')
  const [picked, setPicked] = useState<Set<string>>(new Set(squad?.memberIds ?? []))
  const [confirmDelete, setConfirmDelete] = useState(false)

  const trimmed = name.trim()
  const nameOk = trimmed.length >= 1 && trimmed.length <= 30
  const sameMembers = squad && squad.memberIds.length === picked.size && squad.memberIds.every((id) => picked.has(id))
  const dirty = !squad || trimmed !== squad.name || color !== squad.color || icon !== squad.icon || !sameMembers
  const pending = create.isPending || update.isPending || remove.isPending
  const error = (create.error ?? update.error ?? remove.error)?.message

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameOk || !dirty || pending) return
    const memberIds = [...picked]
    if (squad) update.mutate({ id: squad.id, name: trimmed, color, icon, memberIds }, { onSuccess: () => { toast.success('Squad updated'); onClose() } })
    else create.mutate({ clubId, name: trimmed, color, icon, memberIds }, { onSuccess: () => { toast.success(`${trimmed} squad created`); onClose() } })
  }

  const chosen = members.filter((m) => picked.has(m.memberId))

  return (
    <form onSubmit={submit}>
      <header className="flex items-center justify-between gap-4 border-b-[3px] border-foreground bg-warning px-5 py-4">
        <h2 className="cl-display text-3xl text-primary-foreground md:text-4xl">{editing ? 'Edit squad' : 'New squad'}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="cl-brut-sm cl-press grid size-11 place-items-center bg-card"><X className="size-5" strokeWidth={3} /></button>
      </header>

      <div className="grid gap-6 p-5 md:grid-cols-[200px_1fr] md:p-6">
        {/* Élő előnézet: mez */}
        <div className="cl-brut flex flex-col items-center justify-center gap-3 p-5 text-center" style={{ background: color, color: onColor(color) }} aria-label="Preview">
          <SquadIcon icon={icon} className="size-14" />
          <p className="cl-display line-clamp-2 break-words text-2xl">{trimmed || 'Squad'}</p>
          <p className="font-mono text-xs font-black opacity-80">{picked.size} {picked.size === 1 ? 'PLAYER' : 'PLAYERS'}</p>
        </div>

        <div className="grid gap-5">
          <label className="grid gap-2">
            <span className="cl-display text-lg">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} required autoFocus placeholder="ALPHA"
              className="cl-brut-sm bg-card px-4 py-2.5 text-lg font-black uppercase placeholder:text-muted-foreground/60 focus:outline-none focus:ring-4 focus:ring-primary/40" />
          </label>

          <div className="grid gap-2">
            <span className="cl-display text-lg">Color</span>
            <div role="radiogroup" aria-label="Squad color" className="flex flex-wrap gap-2.5">
              {CLUB_COLORS.map((c) => (
                <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={c} onClick={() => setColor(c)}
                  className={cn('cl-brut-sm cl-press grid size-9 place-items-center', color === c && 'ring-4 ring-primary ring-offset-2 ring-offset-background')} style={{ background: c, color: onColor(c) }}>
                  {color === c && <Check className="size-4" strokeWidth={4} />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <span className="cl-display text-lg">Icon</span>
            <div role="radiogroup" aria-label="Squad icon" className="grid grid-cols-6 gap-2">
              {SQUAD_ICONS.map((i) => (
                <button key={i} type="button" role="radio" aria-checked={icon === i} aria-label={i} onClick={() => setIcon(i)}
                  className={cn('cl-brut-sm cl-press grid aspect-square place-items-center', icon === i ? 'bg-primary text-primary-foreground' : 'bg-card')}>
                  <SquadIcon icon={i} className="size-5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 md:px-6">
        <div className="mb-2 flex items-baseline justify-between"><span className="cl-display text-lg">Players</span><span className="text-xs font-bold text-muted-foreground">{chosen.length} selected</span></div>
        <ul className="cl-brut-sm grid max-h-56 overflow-y-auto bg-card sm:grid-cols-2">
          {members.map((m) => {
            const on = picked.has(m.memberId)
            return (
              <li key={m.memberId}>
                <button type="button" role="checkbox" aria-checked={on}
                  onClick={() => setPicked((s) => { const n = new Set(s); on ? n.delete(m.memberId) : n.add(m.memberId); return n })}
                  className={cn('flex w-full items-center gap-3 border-b-2 border-foreground/20 px-3 py-2 text-left', on && 'bg-primary/25')}>
                  <span className={cn('grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground bg-warning text-[11px] font-black text-primary-foreground', m.isGuest && 'border-dashed')}>
                    {m.image ? <img src={m.image} alt="" className="size-full object-cover" /> : initials(m.name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-bold">{m.name}{m.isGuest && <span className="ml-1 text-xs text-muted-foreground">guest</span>}</span>
                  <span className={cn('grid size-5 place-items-center border-[3px] border-foreground', on && 'bg-primary text-primary-foreground')}>{on && <Check className="size-3" strokeWidth={4} />}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {error && <div className="px-5 pb-4 md:px-6"><FormAlert message={error} /></div>}

      <footer className="flex flex-wrap gap-3 border-t-[3px] border-foreground px-5 py-4 md:px-6">
        {squad && (confirmDelete ? (
          <>
            <button type="button" onClick={() => setConfirmDelete(false)} className="cl-brut-sm cl-press bg-card px-4 py-3 font-black uppercase">Keep</button>
            <button type="button" disabled={pending} onClick={() => remove.mutate(squad.id, { onSuccess: () => { toast(`${squad.name} deleted`); onClose() } })}
              className="cl-brut-sm cl-press bg-destructive px-4 py-3 font-black uppercase text-white">Really delete</button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} aria-label="Delete squad" className="cl-brut-sm cl-press grid size-12 place-items-center bg-card text-destructive"><Trash2 className="size-5" strokeWidth={3} /></button>
        ))}
        <button type="submit" disabled={!nameOk || !dirty || pending} className="cl-brut cl-press ml-auto flex min-w-40 items-center justify-center gap-2 bg-primary px-6 py-3 text-lg font-black uppercase text-primary-foreground">
          <Check className="size-5" strokeWidth={4} /> {editing ? 'Save' : 'Create'}
        </button>
      </footer>
    </form>
  )
}
