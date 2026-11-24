import { Crown, Ghost, Star, User } from 'lucide-react'
import { cn } from '#/lib/utils'
import { avatarTone, initials } from '../lib/colors'
import { memberName } from '../lib/club-view'
import type { ClubMember } from '../types/club.types'
import { EloBadge } from '#/features/matches/components/elo-badge'

const STAMP = {
  LEADER: { label: 'Leader', Icon: Crown, cls: 'bg-warning text-[#1F2937]' },
  CAPTAIN: { label: 'Captain', Icon: Star, cls: 'bg-brand-deep text-white' },
  MEMBER: { label: 'Member', Icon: User, cls: 'bg-primary text-[#1F2937]' },
  GUEST: { label: 'Guest', Icon: Ghost, cls: 'border-dashed bg-card text-[#1F2937]' },
} as const

/** Tag-kártya a klubház MEMBERS rácsában (vendég: szaggatott keret). */
export function MemberCard({ member, isMe }: { member: ClubMember; isMe: boolean }) {
  const s = STAMP[member.role]
  const guest = member.role === 'GUEST'
  const name = memberName(member)
  return (
    <li className={cn('relative bg-card px-4 pb-4 pt-6 text-center', guest ? 'border-[3px] border-dashed border-foreground' : 'cl-brut-sm')}>
      <span className={cn('cl-display absolute -top-2 right-2 inline-flex rotate-3 items-center gap-1 border-2 border-foreground px-1.5 py-0.5 text-[10px]', s.cls)}>
        <s.Icon className="size-3" strokeWidth={3} /> {s.label}
      </span>
      <span className={cn('mx-auto grid size-12 place-items-center overflow-hidden rounded-full border-[3px] border-foreground text-lg font-black text-[#1F2937]', guest && 'border-dashed')} style={{ background: avatarTone(name) }}>
        {member.user?.image ? <img src={member.user.image} alt="" className="size-full object-cover" /> : initials(name)}
      </span>
      <p className="mt-2 truncate text-sm font-extrabold">{name}{isMe && ' (you)'}</p>
      <EloBadge elo={member.user?.elo} />
      <p className="truncate font-mono text-[11px] text-muted-foreground">{guest ? 'GUEST' : member.user?.username ? `@${member.user.username}` : ''}</p>
    </li>
  )
}