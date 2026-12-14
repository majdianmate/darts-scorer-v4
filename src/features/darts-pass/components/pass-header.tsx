import { Crown, Zap } from 'lucide-react'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import '../darts-pass.css'
import { countClaimable } from '../lib/card-state'
import type { PassId } from '../lib/passes'
import type { PassState } from '../services/get-pass.service'
import { PassSwitcher } from './pass-switcher'
import { XpBoostButton } from './xp-boost-button'
import { XP_BOOST_PERCENT } from '../lib/boost'

interface Props {
  state: PassState
  busy: boolean
  onClaimAll: () => void
  onPremium: () => void
  onSwitch: (id: PassId) => void
}

/** A pass fejléce a színpad tetején: a pass választó, szint, XP-sáv, egyenleg, "Claim all" és a prémium (lejárt passnál "Ended"). Telefonon két sorba rendeződik. Színek a témából. */
export function PassHeader({ state, busy, onClaimAll, onPremium, onSwitch }: Props) {
  const { plain, choice } = countClaimable(state.passId, state)
  const pct = state.maxed ? 100 : Math.round((state.into / state.need) * 100)
  return (
    <header className="relative z-20 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-3 md:gap-x-6 md:gap-y-3 md:px-5 md:pt-4">
      <PassSwitcher current={state.passId} onSelect={onSwitch} />

      <div className="min-w-[40%] flex-1 md:min-w-[220px]">
        <div className="flex items-baseline justify-between gap-2 text-white">
          <p className="cl-display text-xl tabular-nums md:text-3xl" style={{ lineHeight: 1 }}>
            Lvl {state.level} <span className="text-white/50">/ {state.maxLevel}</span>
          </p>
          <p className="font-mono text-[10px] font-black uppercase text-white/60 md:text-[11px]">{state.maxed ? 'Max level' : `${state.into} / ${state.need} XP`}</p>
        </div>
        <div className="dp-bar mt-1 h-3 overflow-hidden md:mt-1.5 md:h-3.5" role="progressbar" aria-valuenow={state.level} aria-valuemin={0} aria-valuemax={state.maxLevel}>
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex w-full items-center gap-2 md:w-auto">
        <span className="inline-flex items-center gap-1.5 border-2 border-white/20 bg-black/40 px-2.5 py-1.5 font-mono text-xs font-black text-white md:px-3 md:py-2">
          <WolframIcon className="size-5" /> {state.balance.toLocaleString('en-US')}
        </span>
        <button
          type="button"
          disabled={plain === 0 || busy}
          onClick={onClaimAll}
          title={choice > 0 ? `${choice} reward needs your choice` : undefined}
          className="mt-box-sm mt-press dp-btn px-3 py-1.5 text-[11px] font-black uppercase disabled:opacity-50 md:px-4 md:py-2 md:text-xs"
        >
          {plain === 0 ? 'Claim all' : `Claim all · ${plain}`}
        </button>
        {state.boostUntil && (
          <span className="mt-box-sm dp-btn-premium inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase md:px-4 md:py-2 md:text-xs" title="XP Boost active">
            <Zap className="size-4" strokeWidth={3} fill="currentColor" /> +{XP_BOOST_PERCENT}% XP · until {new Date(state.boostUntil).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <XpBoostButton />
        {!state.hasPremium ? null : state.premium ? (
          <span className="mt-box-sm dp-btn-premium inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase md:px-4 md:py-2 md:text-xs">
            <Crown className="size-4" strokeWidth={3} /> Premium
          </span>
        ) : state.ended ? (
          <span className="mt-box-sm inline-flex items-center gap-1.5 bg-black/40 px-3 py-1.5 text-[11px] font-black uppercase text-white/60 md:px-4 md:py-2 md:text-xs" title="This pass has ended">
            <Crown className="size-4" strokeWidth={3} /> Ended
          </span>
        ) : (
          <button type="button" onClick={onPremium} className="mt-box-sm mt-press dp-btn-premium inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase md:px-4 md:py-2 md:text-xs">
            <Crown className="size-4" strokeWidth={3} /> Premium · {(state.premiumPrice ?? 0).toLocaleString('en-US')}
          </button>
        )}
      </div>
    </header>
  )
}