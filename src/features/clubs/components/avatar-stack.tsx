import type { MemberPreview } from '../types/club.types'
import { avatarTone, initials } from '../lib/colors'

/** Átfedő avatárok az első néhány taggal + "+N" a többiről. */
export function AvatarStack({ members, total, size = 'size-9' }: { members: MemberPreview[]; total: number; size?: string }) {
  const rest = Math.max(0, total - members.length)
  return (
    <div className="flex items-center">
      {members.map((m) => (
        <span key={m.memberId} style={{ background: avatarTone(m.name) }} title={m.name + (m.isGuest ? ' (guest)' : '')}
          className={`${size} -ml-2 grid shrink-0 place-items-center overflow-hidden rounded-full border-[3px] border-foreground text-[11px] font-black text-[#1F2937] first:ml-0 ${m.isGuest ? 'border-dashed' : ''}`}>
          {m.image ? <img src={m.image} alt="" className="size-full object-cover" /> : initials(m.name)}
        </span>
      ))}
      {rest > 0 && (
        <span className={`${size} -ml-2 grid shrink-0 place-items-center rounded-full border-[3px] border-foreground bg-card text-[11px] font-black text-foreground`}>+{rest}</span>
      )}
    </div>
  )
}
