import { useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Crown, Infinity as InfinityIcon, Sparkles, Timer } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useTilt } from '#/features/shop/hooks/use-tilt'
import '../passes-list.css'
import { usePass } from '../hooks/use-pass'
import { useBuyPremium } from '../hooks/use-pass-actions'
import { availability } from '../lib/availability'
import { cardState, countClaimable } from '../lib/card-state'
import { exclusiveRewards } from '../lib/exclusives'
import { passDef, type PassId } from '../lib/passes'
import { ExclusivePreview } from './exclusive-preview'
import { ExclusiveTile } from './exclusive-tile'
import { PassRibbon } from './pass-ribbon'
import { PassThemeProvider } from './pass-theme'
import { PremiumDialog } from './premium-dialog'

/** Pár apró szikra a háttérben (csak transform + opacity): a helyük és a késleltetésük fix, hogy a szerver és a kliens ugyanazt rajzolja. */
const SPARKS = [
  { x: 8, y: 22, d: 0, s: 5 },
  { x: 22, y: 70, d: 1.1, s: 3 },
  { x: 41, y: 15, d: 2.2, s: 4 },
  { x: 56, y: 82, d: 0.6, s: 3 },
  { x: 71, y: 30, d: 1.7, s: 5 },
  { x: 88, y: 64, d: 2.8, s: 4 },
  { x: 94, y: 18, d: 0.3, s: 3 },
] as const

/**
 * A passok listájának kártyája: széles, a pass saját színeivel. Bal oldalt a név, a szint és az XP, jobb oldalt az EXKLUZÍV jutalmak
 * (csak ebből a passból szerezhetők, mindkét sávból): egyikre kattintva megnyílik a kártya a tétellel felvéve, vagy a tétel animációja.
 * Egérrel a kártya megnő, megdől (3D) és átfut rajta a fény; az egész kártyára kattintva megnyílik a pass (az exkluzív kis kártyák kivétel: azok az előnézetet nyitják, és ők is megdőlnek).
 * A prémiumos passnál az "Open pass" mellett "Buy premium" gomb van. A jobb felső sarokban átlós szalag mutatja, meddig szerezhető.
 */
export function PassShowcaseCard({ passId, index = 0, compact = false }: { passId: PassId; index?: number; compact?: boolean }) {
  const def = passDef(passId)
  const { data } = usePass(passId)
  const tilt = useTilt<HTMLElement>(4)
  const buy = useBuyPremium()
  const [open, setOpen] = useState<number | null>(null)
  const [premiumOpen, setPremiumOpen] = useState(false)

  const exclusives = exclusiveRewards(passId)
  const previewable = exclusives.flatMap((e) => (e.item ? [{ ...e, item: e.item }] : []))
  const avail = availability(def)
  const ready = data ? countClaimable(passId, data).plain : 0
  const canBuy = !!data && data.hasPremium && !data.premium && !data.ended && data.premiumPrice !== null
  const back = Object.values(def.rewards.PREMIUM).reduce((n, r) => n + (r.kind === 'wolfram' ? r.amount : 0), 0)
  const pct = !data ? 0 : data.maxed ? 100 : Math.round((data.into / data.need) * 100)

  return (
    <PassThemeProvider passId={passId}>
      <article {...tilt} className="pl-card dp-stage pl-rise relative overflow-hidden border-[3px] border-[#0B1220] text-white" style={{ '--i': index } as CSSProperties}>
        {/* Háttér: lassan úszó fényfoltok, szikrák és a pass neve nagy, halvány betűkkel */}
        <span aria-hidden className="pl-aurora" />
        <span aria-hidden className="pl-watermark cl-display">{def.name}</span>
        {SPARKS.map((p, n) => (
          <span key={n} aria-hidden className="pl-spark" style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.s, height: p.s, animationDelay: `${p.d}s` }} />
        ))}
        <span aria-hidden className="pl-shine" />
        <PassRibbon availability={avail} />
        {/* A teljes kártyát lefedő link: a tartalom átengedi rajta a kattintást (pointer-events), kivéve a gombokat és a kis kártyákat */}
        <Link to="/passes/$passId" params={{ passId }} aria-label={`Open ${def.name}`} className="absolute inset-0 z-[5]" />

        <div className={cn('pointer-events-none relative z-10 grid gap-6', compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8')}>
          {/* Bal: név, szint, XP, elérhetőség, gombok */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="pr-16 sm:pr-0">
              <p className="dp-accent-text flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-widest">
                <Sparkles className="size-3.5" strokeWidth={3} /> Battle pass
              </p>
              <h2 className={cn('cl-display', compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl')} style={{ lineHeight: 0.95 }}>{def.name}</h2>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <p className="cl-display text-2xl tabular-nums" style={{ lineHeight: 1 }}>
                  Lvl {data?.level ?? 0} <span className="text-white/50">/ {def.maxLevel}</span>
                </p>
                {data?.premium && (
                  <span className="dp-btn-premium inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                    <Crown className="size-3" strokeWidth={3} /> Premium
                  </span>
                )}
              </div>
              <div className="dp-bar h-3 overflow-hidden"><i style={{ width: `${pct}%` }} /></div>
              <p className="font-mono text-[11px] font-black uppercase text-white/60">
                {data ? (ready > 0 ? <span className="dp-accent-text">{ready} reward{ready === 1 ? '' : 's'} ready to claim</span> : data.maxed ? 'Completed' : `${data.into} / ${data.need} XP to next level`) : 'Loading...'}
              </p>
            </div>

            <p className="flex items-center gap-2 font-mono text-[11px] font-black uppercase text-white/70">
              {avail.kind === 'endless' ? <InfinityIcon className="size-4 text-[var(--dp-premium)]" strokeWidth={3} /> : <Timer className="size-4 text-[var(--dp-premium)]" strokeWidth={3} />}
              {avail.kind === 'endless' ? 'Available forever' : avail.kind === 'ended' ? 'Ended' : `Available until ${avail.endsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
            </p>

            <div className="pointer-events-auto mt-auto flex flex-wrap gap-3">
              <Link to="/passes/$passId" params={{ passId }} className="dp-btn mt-box-sm mt-press inline-flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-black uppercase sm:flex-none">
                Open pass <ArrowRight className="size-4" strokeWidth={3} />
              </Link>
              {canBuy && (
                <button type="button" onClick={() => setPremiumOpen(true)} className="dp-btn-premium mt-box-sm mt-press inline-flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-black uppercase sm:flex-none">
                  <Crown className="size-4" strokeWidth={3} /> Buy premium · {data.premiumPrice!.toLocaleString('en-US')}
                </button>
              )}
            </div>
          </div>

          {/* Jobb: az exkluzív jutalmak mindkét sávból (kattintásra megnézhetők) */}
          <div className={cn('min-w-0', !compact && 'lg:pt-10')}>
            <p className="mb-3 flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-widest text-white/60">
              <span className="dp-mythic relative inline-block overflow-hidden px-2 py-0.5 text-[9px] text-[#0B1220]"><span className="relative z-10">Exclusive</span></span>
              Only from this pass · tap to preview
            </p>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {exclusives.map((e, n) => (
                <ExclusiveTile
                  key={`${e.track}:${e.level}`}
                  exclusive={e}
                  index={n}
                  claimed={!!data && cardState(data, e.track, e.level) === 'claimed'}
                  locked={!!data && ['locked', 'premium-locked'].includes(cardState(data, e.track, e.level))}
                  showTrack={def.premiumPrice !== null}
                  onOpen={() => setOpen(previewable.findIndex((p) => p.level === e.level && p.track === e.track))}
                />
              ))}
            </ul>
          </div>
        </div>
      </article>

      {premiumOpen && canBuy && (
        <PremiumDialog
          name={data.name}
          price={data.premiumPrice!}
          back={back}
          balance={data.balance}
          busy={buy.isPending}
          onBuy={() => buy.mutate({ passId }, { onSuccess: () => setPremiumOpen(false) })}
          onClose={() => setPremiumOpen(false)}
        />
      )}
      {open !== null && previewable.length > 0 && <ExclusivePreview items={previewable} initial={open} onClose={() => setOpen(null)} />}
    </PassThemeProvider>
  )
}