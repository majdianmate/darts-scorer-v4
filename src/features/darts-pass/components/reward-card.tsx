import { Check, Eye, Lock } from 'lucide-react'
import { RARITY_META } from '#/features/shop/lib/meta'
import { cn } from '#/lib/utils'
import '../darts-pass.css'
import type { CardState } from '../lib/card-state'
import { viewReward, type RewardRarity } from '../lib/reward-view'
import type { PassReward, Track } from '../lib/types'
import { RewardArt } from './reward-art'

const COLOR: Record<RewardRarity, string> = { COMMON: '#9CA3AF', RARE: '#3B82F6', EPIC: '#8B5CF6', LEGENDARY: '#F59E0B', MYTHIC: 'var(--dp-accent)' }
const stripe = (r: RewardRarity | null): string => (r === 'MYTHIC' ? 'var(--dp-milestone)' : r ? RARITY_META[r].stripe : '#9CA3AF')

interface Props {
  reward: PassReward
  track: Track
  /** A szint; a 0 a kezdő ajándék. */
  level: number
  state: CardState
  /** Nagy jutalmú szint: a téma átmenetével jelölt fejléc. */
  milestone: boolean
  /** A következő szint (amire a játékos éppen gyűjt): XP-haladással és kiemelve. */
  next: { into: number; need: number } | null
  selected: boolean
  busy: boolean
  onSelect: () => void
  onClaim: () => void
  /** A szem: a tétel megnézése (animáció, váltás). */
  onPreview: () => void
}

/**
 * Egy jutalom a sávban: fejléc (szint, ritkaság), rombusz-keretes kép, típus és név, állapot, gombok (átvétel + szem = megnézés az animációval) és a ritkaság csíkja.
 * Az exkluzív (Mythic) jutalmon átlós "Mythic" szalag van a jobb szélen. A 0. szint (kezdő ajándék) fejléce "Starter". Magassága a sávhoz igazodik (a kép rugalmasan zsugorodik). A színek a téma változóiból jönnek.
 */
export function RewardCard({ reward, track, level, state, milestone, next, selected, busy, onSelect, onClaim, onPreview }: Props) {
  const view = viewReward(reward)
  const dim = state === 'locked' || state === 'premium-locked'
  const color = COLOR[view.rarity ?? 'COMMON']
  const mythic = view.rarity === 'MYTHIC'
  // A még nem elérhető (Mythic helyfoglaló) jutalom soha nem átvehető, akkor sem, ha a szint megvan
  const canClaim = state === 'claimable' && !view.soon
  const status =
    state === 'claimed' ? <span className="inline-flex items-center gap-1 text-emerald-500"><Check className="size-3" strokeWidth={4} /> Claimed</span>
    : view.soon && state !== 'premium-locked' ? <span className="text-muted-foreground">Coming soon</span>
    : canClaim ? <span className="dp-accent-text">Ready to claim</span>
    : next ? null
    : state === 'premium-locked' ? <span className="dp-premium-text inline-flex items-center gap-1"><Lock className="size-3" strokeWidth={3} /> Premium pass</span>
    : view.soon ? <span className="text-muted-foreground">Coming soon</span>
    : <span className="inline-flex items-center gap-1 text-muted-foreground"><Lock className="size-3" strokeWidth={3} /> Unlock at lvl {level}</span>
  const label =
    state === 'claimed' ? 'Collected'
    : view.soon ? 'Soon'
    : canClaim ? (reward.kind === 'choice' ? 'Choose' : 'Claim')
    : state === 'premium-locked' ? 'Premium'
    : level === 0 ? 'Start' : `Lvl ${level}`

  return (
    <div
      onClick={onSelect}
      data-claim-card={`${track}:${level}`}
      aria-label={level === 0 ? `Starter gift: ${view.title}` : `${track === 'FREE' ? 'Free' : 'Premium'} level ${level}: ${view.title}`}
      className={cn(
        'mt-box-sm relative flex h-full w-full cursor-pointer flex-col overflow-hidden bg-card text-left text-foreground',
        milestone && 'dp-card-milestone',
        next && 'outline outline-[3px] outline-offset-2 outline-[var(--dp-accent)]',
        selected && 'dp-selected',
        canClaim && 'dp-pulse',
      )}
    >
      <div className={cn('flex h-7 [@media(max-height:820px)]:h-6 shrink-0 items-center justify-between px-3 font-mono text-[10px] font-black uppercase', milestone ? 'dp-milestone-bg text-white' : 'bg-black/10')}>
        {level === 0 ? <span className="text-base">Starter</span> : <span><span className="opacity-70">Lvl</span> <span className="text-base">{String(level).padStart(2, '0')}</span></span>}
        <span>{milestone ? '✦ Milestone' : (view.rarity ? RARITY_META[view.rarity].label : track === 'FREE' ? 'Free' : 'Premium')}</span>
      </div>

      {/* Exkluzív (Mythic) jutalom: átlós szalag a kártya jobb szélén, a fejléc alatt */}
      {mythic && <span aria-hidden className="dp-ribbon"><b className="dp-mythic">Mythic</b></span>}

      <div className={cn('relative grid min-h-[48px] flex-1 place-items-center overflow-hidden', dim && 'opacity-60')}>
        <div className="relative grid aspect-square h-full max-h-[104px] place-items-center rounded-full border-2 border-dashed border-foreground/20">
          <span className="absolute size-[62%] rotate-45 border-2" style={{ borderColor: color, boxShadow: `3px 3px 0 ${mythic ? 'var(--dp-accent-soft)' : 'rgb(0 0 0 / 0.35)'}` }} />
          <RewardArt view={view} size={38} className="relative" />
        </div>
      </div>

      <div className={cn('shrink-0 px-3', dim && 'opacity-80')}>
        <p className="font-mono text-[9px] font-bold uppercase text-muted-foreground">{view.sub}</p>
        <p className="line-clamp-2 text-[15px] [@media(max-height:820px)]:text-[13px] font-black uppercase leading-[1.05]">{view.title}</p>
      </div>

      <div className="flex h-9 [@media(max-height:820px)]:h-7 shrink-0 flex-col justify-center px-3 font-mono text-[9px] font-black uppercase">
        {next ? (
          <>
            <span className="text-muted-foreground">{next.into} / {next.need} XP · next</span>
            <span className="dp-bar mt-1 block h-2"><i style={{ width: `${Math.round((next.into / next.need) * 100)}%` }} /></span>
          </>
        ) : status}
      </div>

      <div className="flex shrink-0 gap-2 px-3 pb-2 [@media(max-height:820px)]:pb-1.5">
        <button
          type="button"
          disabled={!canClaim || busy}
          onClick={(e) => (e.stopPropagation(), onClaim())}
          className={cn('mt-box-sm mt-press h-8 [@media(max-height:820px)]:h-7 flex-1 font-mono text-[11px] font-black uppercase', canClaim ? 'dp-btn' : 'bg-muted text-muted-foreground opacity-70')}
        >
          {label}
        </button>
        <button type="button" aria-label="Preview" onClick={(e) => (e.stopPropagation(), onPreview())} className="mt-box-sm mt-press grid size-8 [@media(max-height:820px)]:size-7 shrink-0 place-items-center bg-card">
          <Eye className="size-4" strokeWidth={2.5} />
        </button>
      </div>

      <span className={cn('h-1.5 w-full shrink-0', milestone && 'dp-milestone-bg')} style={milestone ? undefined : { background: stripe(view.rarity) }} />
    </div>
  )
}