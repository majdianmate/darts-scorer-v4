import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Crown, Lock, LogOut, MoreHorizontal, Pencil, Swords, Trash2, Users, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import { canDeleteClub, canEditClub, canLeaveClub } from '../lib/permissions'
import { topMembers } from '../lib/club-view'
import { onColor } from '../lib/colors'
import { useDeleteClub } from '../hooks/use-delete-club'
import { useLeaveClub } from '../hooks/use-leave-club'
import type { ClubRole, MyClub } from '../types/club.types'
import { AvatarStack } from './avatar-stack'
import { ClubBanner } from './club-banner'

const TILTS = ['-1.5deg', '1deg', '-0.5deg', '1.5deg']
const ROLE_LABEL: Record<ClubRole, string> = { LEADER: 'Leader', CAPTAIN: 'Captain', MEMBER: 'Member', GUEST: 'Guest' }

interface Props {
  club: MyClub
  index: number
  onEdit: (club: MyClub) => void
  onMembers: (club: MyClub) => void
  onOpen?: (club: MyClub) => void
  onMatch?: (club: MyClub) => void
}

export function ClubCard({ club, index, onEdit, onMembers, onOpen, onMatch }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [asking, setAsking] = useState<'delete' | 'leave' | null>(null)
  const del = useDeleteClub()
  const leave = useLeaveClub()
  const busy = del.isPending || leave.isPending
  const ink = onColor(club.color)

  const close = () => { setFlipped(false); setAsking(null) }
  useEffect(() => {
    if (!flipped) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setFlipped(false); setAsking(null) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipped])

  const run = (kind: 'delete' | 'leave') => {
    const m = kind === 'delete' ? del : leave
    m.mutate(club.id, {
      onSuccess: () => toast.success(kind === 'delete' ? `${club.name} deleted` : `You left ${club.name}`),
      onError: (e) => toast.error(e.message),
    })
  }

  return (
    <li className="cl-rise mb-8 break-inside-avoid" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
      <div className={cn('cl-flip', flipped && 'is-flipped')}>
        <div className="cl-flip-inner cl-tilt" style={{ '--tilt': TILTS[index % TILTS.length] } as React.CSSProperties}>
          {/* ELŐLAP */}
          <article className="cl-face cl-face-front cl-brut relative overflow-hidden bg-card" aria-hidden={flipped}>
            <ClubBanner color={club.color} banner={club.banner} name={club.name} className="h-32 border-b-[3px] border-foreground" />
            <span className="cl-display cl-stamp absolute left-3 top-3 border-[3px] border-foreground bg-card px-2 py-1 text-xs text-foreground" style={{ rotate: '-7deg' }}>
              {club.myRole === 'LEADER' && <Crown className="mr-1 inline size-3 -translate-y-px" strokeWidth={3} />}{ROLE_LABEL[club.myRole]}
            </span>
            <button type="button" onClick={() => setFlipped(true)} aria-label={`Actions for ${club.name}`} tabIndex={flipped ? -1 : 0}
              className="cl-brut-sm cl-press absolute right-3 top-3 grid size-10 place-items-center bg-card text-foreground">
              <MoreHorizontal className="size-5" strokeWidth={3} />
            </button>
            <div className="space-y-4 p-4">
              <button type="button" onClick={() => onOpen?.(club)} tabIndex={flipped ? -1 : 0} className="block w-full text-left">
                <h3 className="cl-display line-clamp-2 text-3xl">{club.name}</h3>
                <p className="mt-2 font-mono text-xs font-bold text-muted-foreground">
                  {club._memberCount} {club._memberCount === 1 ? 'MEMBER' : 'MEMBERS'} · {club._squadCount} {club._squadCount === 1 ? 'SQUAD' : 'SQUADS'}
                </p>
              </button>
              <AvatarStack members={topMembers(club)} total={club._memberCount} />
              {club.squads.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {club.squads.slice(0, 4).map((s) => (
                    <li key={s.id} className="border-2 border-foreground px-2 py-0.5 text-[11px] font-black uppercase" style={{ background: s.color, color: onColor(s.color) }}>{s.name}</li>
                  ))}
                  {club.squads.length > 4 && <li className="border-2 border-foreground bg-card px-2 py-0.5 text-[11px] font-black">+{club.squads.length - 4}</li>}
                </ul>
              )}
              <button type="button" onClick={() => onMatch?.(club)} tabIndex={flipped ? -1 : 0}
                className="cl-brut cl-press flex w-full items-center justify-center gap-2 py-3 text-xl font-black uppercase" style={{ background: club.color, color: ink }}>
                <Swords className="size-5" strokeWidth={3} /> Match
              </button>
            </div>
          </article>

          {/* HÁTLAP */}
          <aside className="cl-face cl-face-back cl-brut flex flex-col gap-3 bg-card p-4" aria-hidden={!flipped} aria-label={`${club.name} actions`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="cl-display line-clamp-1 text-2xl">{club.name}</h3>
              <button type="button" onClick={close} aria-label="Close actions" tabIndex={flipped ? 0 : -1} className="cl-brut-sm cl-press grid size-9 shrink-0 place-items-center bg-card">
                <X className="size-5" strokeWidth={3} />
              </button>
            </div>
            {asking ? (
              <div className="flex flex-1 flex-col justify-center gap-3 text-center">
                <p className="cl-display text-2xl">{asking === 'delete' ? 'Delete forever?' : 'Leave this club?'}</p>
                <p className="text-sm font-semibold text-muted-foreground">
                  {asking === 'delete' ? 'Members, squads and banner are gone for good.' : 'You will need a new invite to come back.'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setAsking(null)} disabled={busy} className="cl-brut-sm cl-press bg-card py-2 font-black uppercase">Cancel</button>
                  <button type="button" onClick={() => run(asking)} disabled={busy} className="cl-brut-sm cl-press bg-destructive py-2 font-black uppercase text-white">
                    {busy ? '…' : asking === 'delete' ? 'Delete' : 'Leave'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-center gap-2.5">
                <Action icon={Users} label="Members" tab={flipped} onClick={() => { close(); onMembers(club) }} />
                <Action icon={Pencil} label="Edit club" tab={flipped} locked={!canEditClub(club.myRole)} lockedHint="Captains and leaders only"
                  onClick={() => { close(); onEdit(club) }} />
                <Action icon={LogOut} label="Leave club" tab={flipped} locked={!canLeaveClub(club.myRole)} lockedHint="The leader can't leave"
                  onClick={() => setAsking('leave')} />
                <Action icon={Trash2} label="Delete club" tab={flipped} locked={!canDeleteClub(club.myRole)} lockedHint="Leader only" danger
                  onClick={() => setAsking('delete')} />
              </div>
            )}
          </aside>
        </div>
      </div>
    </li>
  )
}

function Action({ icon: Icon, label, onClick, locked, lockedHint, danger, tab }: {
  icon: typeof Lock; label: string; onClick: () => void; locked?: boolean; lockedHint?: string; danger?: boolean; tab: boolean
}) {
  return (
    <button type="button" onClick={locked ? undefined : onClick} aria-disabled={locked} title={locked ? lockedHint : undefined} tabIndex={tab ? 0 : -1}
      className={cn('cl-brut-sm flex w-full items-center gap-3 px-3 py-2.5 text-left font-black uppercase', locked ? 'cl-locked bg-muted' : 'cl-press', !locked && (danger ? 'bg-destructive text-white' : 'bg-card'))}>
      <Icon className="size-5 shrink-0" strokeWidth={3} />
      <span className="flex-1">{label}</span>
      {locked && <Lock className="size-4" strokeWidth={3} />}
    </button>
  )
}