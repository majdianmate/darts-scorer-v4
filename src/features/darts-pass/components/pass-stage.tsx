import { useLayoutEffect, useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import { ItemPreview, MiniThumb } from '#/features/shop/components/item-art'
import { KIND_UI } from '#/features/shop/components/kinds'
import { slotOf } from '#/features/shop/lib/catalog'
import { RARITY_META } from '#/features/shop/lib/meta'
import type { Equipped } from '#/features/shop/lib/types'
import { UserCard } from '#/features/user-card/components/user-card'
import { useMyCard } from '#/features/user-card/hooks/use-my-card'
import { cn } from '#/lib/utils'
import '../darts-pass.css'
import { cardState } from '../lib/card-state'
import { passDef } from '../lib/passes'
import { viewReward } from '../lib/reward-view'
import type { PassState } from '../services/get-pass.service'
import type { Selection } from './pass-track'
import { RewardArt } from './reward-art'

interface Props {
  state: PassState
  selected: Selection
  busy: boolean
  onClaim: () => void
  onPremium: () => void
  /** Kompakt, egymás alá rendezett nézet (telefonon a felugró előnézetben); egyébként a háttér előtti széles színpad. */
  compact?: boolean
}

/** A tartalmat (a kártyát) a rendelkezésre álló helyre kicsinyíti, hogy semmi ne lógjon ki a színpadról. */
function useFit() {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const b = box.current
    const i = inner.current
    if (!b || !i) return
    const calc = () => setScale(Math.max(0.3, Math.min(1, b.clientHeight / i.offsetHeight, b.clientWidth / i.offsetWidth)))
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(b)
    ro.observe(i)
    return () => ro.disconnect()
  }, [])
  return { box, inner, scale }
}

/**
 * A színpad: a háttér előtt középen a játékos kártyája a kiválasztott jutalommal felvéve (keret, címke, flight), bal oldalt a jutalom részletei
 * és a fő gomb, jobbra a tétel előnézete. Felpróbálás: kattints egy kártyára a sávban. A választós jutalomnál a tételek között is lehet váltani.
 * Kompakt módban (telefon) a kártya és a részletek egymás alatt vannak.
 */
export function PassStage({ state, selected, busy, onClaim, onPremium, compact }: Props) {
  const reward = passDef(state.passId).rewards[selected.track][selected.level]
  // Választós jutalomnál melyik tételt nézi éppen (a kiválasztás váltásakor visszaáll)
  const [pick, setPick] = useState<{ key: string; id: string } | null>(null)
  const fit = useFit()

  const key = `${selected.track}:${selected.level}`
  const view = reward ? viewReward(reward) : null
  const item = view ? ((view.options && pick?.key === key ? view.options.find((o) => o.id === pick.id) : undefined) ?? view.item ?? view.options?.[0]) : undefined
  const slot = item ? slotOf(item.type) : null
  const tryOn: Equipped = slot && item ? { [slot]: item.id } : {}
  const card = useMyCard(tryOn)
  if (!reward || !view) return null

  const st = cardState(state, selected.track, selected.level)
  const rarity = view.rarity
  const action =
    st === 'claimed' ? { label: 'Claimed', disabled: true, run: () => {}, premium: false }
    : view.soon ? { label: 'Coming soon', disabled: true, run: () => {}, premium: false }
    : st === 'claimable' ? { label: reward.kind === 'choice' ? 'Choose reward' : 'Claim reward', disabled: busy, run: onClaim, premium: false }
    : st === 'premium-locked' ? { label: `Unlock premium · ${(state.premiumPrice ?? 0).toLocaleString('en-US')}`, disabled: false, run: onPremium, premium: true }
    : { label: `Reach level ${selected.level}`, disabled: true, run: () => {}, premium: false }

  // A tétel előnézete, ugyanaz, mint a shopban: a kép és a típus saját lejátszója (score display, win animáció, téma, belépő animáció ...)
  const Detail = item ? KIND_UI[item.type].Detail : undefined
  const preview = item && (
    <div className="w-full max-w-xs overflow-hidden rounded-md border-[3px] border-white/15 bg-black/30">
      <div className="grid place-items-center overflow-hidden p-3"><ItemPreview item={item} name={card.name} /></div>
      {Detail && <Detail item={item} name={card.name} />}
    </div>
  )

  const options = view.options && (
    <ul className={cn('flex flex-wrap gap-2', compact ? 'justify-center' : 'justify-end')}>
      {view.options.map((o) => (
        <li key={o.id}>
          <button type="button" onClick={() => setPick({ key, id: o.id })} className={cn('mt-box-sm mt-press flex items-center gap-2 bg-card py-1 pl-1 pr-3 text-left text-xs font-black uppercase text-foreground', item?.id === o.id && 'dp-selected')}>
            <MiniThumb item={o} size={36} /> {o.name}
          </button>
        </li>
      ))}
    </ul>
  )

  const details = (
    <div className={cn('flex min-w-0 flex-col gap-3 text-white', compact && 'w-full items-center text-center')}>
      <div className={cn('flex items-start gap-3', compact && 'flex-col items-center')}>
        <RewardArt view={view} size={compact ? 48 : 64} />
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-black uppercase tracking-widest text-white/60">{selected.track === 'FREE' ? 'Free' : 'Premium'} · Level {selected.level}</p>
          <h2 className="cl-display text-2xl uppercase md:text-3xl" style={{ lineHeight: 1 }}>{view.title}</h2>
          <p className={cn('mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase text-white/60', compact && 'justify-center')}>
            {view.sub}
            {rarity && rarity !== 'MYTHIC' && <span className={`px-2 py-0.5 text-[9px] font-black ${RARITY_META[rarity].tag}`}>{RARITY_META[rarity].label}</span>}
            {rarity === 'MYTHIC' && <span className="dp-mythic relative overflow-hidden px-2 py-0.5 text-[9px] font-black text-[#0B1220]"><span className="relative z-10">Mythic</span></span>}
          </p>
        </div>
      </div>
      {item?.description && <p className="max-w-sm text-sm font-semibold text-white/70">{item.description}</p>}
      {view.soon && <p className="max-w-sm text-sm font-semibold text-white/70">A new Mythic item is being made for this slot. It will show up here and unlock for everyone who has reached the level.</p>}
      <button
        type="button"
        disabled={action.disabled}
        onClick={action.run}
        className={cn('mt-box-sm mt-press inline-flex w-full max-w-sm items-center justify-center gap-2 px-4 py-3 text-sm font-black uppercase disabled:opacity-60', action.premium ? 'dp-btn-premium' : 'dp-btn')}
      >
        {st === 'premium-locked' && <Lock className="size-4" strokeWidth={3} />} {action.label}
      </button>
    </div>
  )

  if (compact) {
    return (
      <div className="dp-stage flex max-h-[72vh] flex-col items-center gap-4 overflow-y-auto border-[3px] border-[#0B1220] p-4">
        <UserCard {...card} className="w-[15rem]" />
        {options}
        {details}
        {preview}
      </div>
    )
  }

  return (
    <section className="relative z-10 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] items-center gap-4 overflow-hidden px-5 py-3">
      {/* Bal: a jutalom adatai és a fő gomb */}
      <div className="order-1">{details}</div>

      {/* Közép: a saját kártya a felpróbált tétellel */}
      <div ref={fit.box} className="order-2 grid h-full min-h-0 place-items-center overflow-hidden">
        <div ref={fit.inner} style={{ transform: `scale(${fit.scale})` }} className="origin-center">
          <UserCard {...card} className="w-[17rem]" />
        </div>
      </div>

      {/* Jobb: a tétel előnézete (hang, effekt, flight) és a választható tételek */}
      <div className="order-3 flex min-w-0 flex-col items-end gap-3">
        {options}
        {preview}
      </div>
    </section>
  )
}