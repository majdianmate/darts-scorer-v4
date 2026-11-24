import type { ClubMember } from '../types/club.types'
import { avatarTone, initials } from '../lib/colors'
import { memberName } from '../lib/club-view'

/** Átfedő avatárok az első néhány taggal + "+N" a többiről. */
export function AvatarStack({ members, total, size = 'size-9' }: { members: ClubMember[]; total: number; size?: string }) {
  const rest = Math.max(0, total - members.length)
  return (
    <div className="flex items-center">
      {members.map((m) => {
        const name = memberName(m)
        const guest = m.role === 'GUEST'
        return (
          <span key={m.id} style={{ background: avatarTone(name) }} title={name + (guest ? ' (guest)' : '')}
            className={`${size} -ml-2 grid shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground text-[11px] font-black text-[#1F2937] first:ml-0 ${guest ? 'border-dashed' : ''}`}>
            {m.user?.image ? <img src={m.user.image} alt="" className="size-full object-cover" /> : initials(name)}
          </span>
        )
      })}
      {rest > 0 && (
        <span className={`${size} -ml-2 grid shrink-0 place-items-center rounded-full border-[3px] border-foreground bg-card text-[11px] font-black text-foreground`}>+{rest}</span>
      )}
    </div>
  )
}