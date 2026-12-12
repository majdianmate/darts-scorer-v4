import type { ClubMember } from '../types/club.types'
import { PlayerAvatar } from '#/components/player-avatar'
import { memberName } from '../lib/club-view'

/** Átfedő avatárok az első néhány taggal + "+N" a többiről. */
export function AvatarStack({ members, total, size = 36 }: { members: ClubMember[]; total: number; size?: number }) {
  const rest = Math.max(0, total - members.length)
  return (
    <div className="flex items-center">
      {members.map((m) => {
        const name = memberName(m)
        const guest = m.role === 'GUEST'
        return (
          <PlayerAvatar key={m.id} name={name} image={m.user?.image} userId={m.user?.id} guest={guest} shape="circle" size={size} border={3} className="-ml-2 first:ml-0" />
        )
      })}
      {rest > 0 && (
        <span style={{ width: size, height: size }} className="-ml-2 grid shrink-0 place-items-center rounded-full border-[3px] border-foreground bg-card text-[11px] font-black text-foreground">+{rest}</span>
      )}
    </div>
  )
}