import { PlayerTag } from '#/features/shop/components/player-tag'
import { PlayerAvatar } from '#/features/shop/components/player-avatar'
import { useEquippedFrame } from '#/features/shop/hooks/use-cosmetics'
import type { UserType } from '#/lib/auth.types'

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'
const cardNo = (id: string) => String(parseInt(id.replace(/[^0-9a-f]/gi, '').slice(0, 6) || '0', 16) % 1000000).padStart(6, '0')

interface PlayerCardProps {
  profile: Pick<UserType, 'id' | 'image' | 'username' | 'createdAt'>
  name: string
  displayName: string
}

/** Élő előnézet: a mezők szerkesztésekor azonnal frissül. */
export function PlayerCard({ profile, name, displayName }: PlayerCardProps) {
  const frame = useEquippedFrame(profile.id)
  return (
    <div className="mx-auto w-full max-w-[240px] rotate-[2deg] border-[3px] border-[var(--st-ink)] bg-card shadow-[var(--st-hard-lg)]">
      <div className="st-label flex items-center justify-between bg-[var(--st-ink)] px-3 py-1.5 text-[9px] text-background">
        <span className="text-primary">Player card</span><span>No.{cardNo(profile.id)}</span>
      </div>
      <div className="st-halftone relative grid h-20 place-items-end bg-primary/25" style={{ backgroundSize: '6px 6px' }}>
        {frame ? (
          <PlayerAvatar name={name || displayName} image={profile.image} userId={profile.id} shape="circle" size={72} className="absolute -bottom-9 left-1/2 -translate-x-1/2" fallbackClassName="st-display bg-warning text-xl text-primary-foreground" />
        ) : (
          <span className="st-halftone-ring absolute -bottom-9 left-1/2 grid size-[72px] -translate-x-1/2 place-items-center overflow-hidden rounded-full border-[3px] border-[var(--st-ink)] bg-warning p-[3px]">
            {profile.image ? <img src={profile.image} alt="" className="size-full rounded-full object-cover" /> : (
              <span className="st-display grid size-full place-items-center rounded-full bg-warning text-xl text-primary-foreground">{initials(name || displayName)}</span>
            )}
          </span>
        )}
      </div>
      <div className="px-3 pb-3 pt-11 text-center">
        <p className="st-display truncate text-2xl leading-none">{displayName || '—'}</p>
        <div className="mt-2 flex justify-center"><PlayerTag userId={profile.id} /></div>
        <p className="st-mono mx-auto mt-2 inline-block max-w-full truncate border-2 border-[var(--st-ink)] bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">@{profile.username}</p>
        <p className="mt-2 truncate text-xs text-muted-foreground">{name}</p>
      </div>
      <div className="grid grid-cols-2 border-t-[3px] border-[var(--st-ink)]">
        <div className="border-r-[3px] border-[var(--st-ink)] px-3 py-2">
          <p className="st-label text-[8px] text-muted-foreground">Member since</p>
          <p className="st-display text-[12px]">{profile.createdAt.toLocaleDateString('en', { month: 'short', year: 'numeric' })}</p>
        </div>
        <div className="px-3 py-2">
          <p className="st-label text-[8px] text-muted-foreground">Status</p>
          <p className="st-label text-[10px] text-[var(--dark-cyan)] dark:text-primary">● Active</p>
        </div>
      </div>
      <div aria-hidden className="st-hazard h-2" />
    </div>
  )
}
