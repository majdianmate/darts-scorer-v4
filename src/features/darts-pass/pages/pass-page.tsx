import { useEffect, useMemo, useRef, useState } from 'react'
import { useMedia } from '#/components/Sidebar/use-media'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { ChoiceDialog } from '../components/choice-dialog'
import { PassHeader } from '../components/pass-header'
import { PassStage } from '../components/pass-stage'
import { PassThemeProvider } from '../components/pass-theme'
import { PassTrack, type Selection } from '../components/pass-track'
import { Modal } from '../components/modal'
import { PremiumDialog } from '../components/premium-dialog'
import { useBuyPremium, useClaimAll, useClaimReward } from '../hooks/use-pass-actions'
import { useFillViewport } from '../hooks/use-fill-viewport'
import { usePass } from '../hooks/use-pass'
import { cardState } from '../lib/card-state'
import { passDef, type PassId } from '../lib/passes'
import { viewReward } from '../lib/reward-view'

interface Props {
  passId: PassId
  /** Másik passra váltás (a route a másik pass oldalára visz). */
  onSwitch: (id: PassId) => void
}

/**
 * Egy pass saját oldala (`/passes/<passId>`): egy képernyőt kitöltő doboz. Felül a háttér (fejléc + a saját kártya a felpróbált tétellel),
 * alul a görgethető jutalomsáv. Nem görget lefelé (csak a sáv oldalra). A színeket a pass témája adja (`lib/passes.ts`).
 * Prémium nélküli passnál egy sor kártya van, ezért a sáv kisebb és a színpad (az előnézet) nagyobb.
 */
export function PassPage({ passId, onSwitch }: Props) {
  const { data, isPending, error } = usePass(passId)
  const claim = useClaimReward()
  const claimAll = useClaimAll()
  const buy = useBuyPremium()
  const [picked, setPicked] = useState<Selection | null>(null)
  const [choice, setChoice] = useState<Selection | null>(null)
  const [premiumOpen, setPremiumOpen] = useState(false)
  // Telefonon nincs hely a háttérnek: az előnézet felugró ablakban nyílik (a kártya szemére koppintva)
  const wide = useMedia('(min-width: 768px)')
  const [sheet, setSheet] = useState(false)
  const fill = useFillViewport()
  const root = useRef<HTMLDivElement>(null)

  // A görgő az oldalon (a sávon kívül) sem mozgatja a lapot
  useEffect(() => {
    const el = root.current
    if (!el) return
    const stop = (e: WheelEvent) => e.preventDefault()
    el.addEventListener('wheel', stop, { passive: false })
    return () => el.removeEventListener('wheel', stop)
  }, [data === undefined])

  // Alapból: az első átvehető jutalom, különben a következő a free sávban
  const first = useMemo<Selection | null>(() => {
    if (!data) return null
    const def = passDef(passId)
    for (let level = 1; level <= def.maxLevel; level++) for (const track of ['FREE', 'PREMIUM'] as const) { const r = def.rewards[track][level]; if (r && r.kind !== 'soon' && cardState(data, track, level) === 'claimable') return { track, level } }
    return { track: 'FREE', level: Math.min(def.maxLevel, data.level + 1) }
  }, [data, passId])

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load the pass.'}</p>

  const selected = picked ?? first!
  const def = passDef(passId)
  const back = Object.values(def.rewards.PREMIUM).reduce((n, r) => n + (r.kind === 'wolfram' ? r.amount : 0), 0)
  const busyKey = claim.isPending && claim.variables ? `${claim.variables.track}:${claim.variables.level}` : null

  const doClaim = (s: Selection) => {
    const reward = def.rewards[s.track][s.level]
    if (reward?.kind === 'choice') setChoice(s)
    else claim.mutate({ passId, level: s.level, track: s.track })
  }
  const choiceReward = choice ? def.rewards[choice.track][choice.level] : undefined

  return (
    <PassThemeProvider passId={passId} className="clubs w-full overflow-hidden" setEl={fill.setEl} style={fill.style}>
      <div ref={root} className="flex h-full flex-col overflow-hidden">
        <div className={cn('dp-stage flex min-h-0 flex-col', data.hasPremium ? 'md:flex-[40_1_0%]' : 'md:flex-[64_1_0%]')}>
          <PassHeader state={data} busy={claimAll.isPending} onClaimAll={() => claimAll.mutate({ passId })} onPremium={() => setPremiumOpen(true)} onSwitch={onSwitch} />
          {wide ? <PassStage state={data} selected={selected} busy={claim.isPending} onClaim={() => doClaim(selected)} onPremium={() => setPremiumOpen(true)} /> : <div className="h-3" />}
        </div>
        <PassTrack
          state={data}
          selected={selected}
          busyKey={busyKey}
          onSelect={(s) => {
            setPicked(s)
            if (!wide) setSheet(true)
          }}
          onClaim={doClaim}
        />
      </div>

      {sheet && !wide && (
        <Modal title="Preview" onClose={() => setSheet(false)}>
          <PassStage compact state={data} selected={selected} busy={claim.isPending} onClaim={() => doClaim(selected)} onPremium={() => setPremiumOpen(true)} />
        </Modal>
      )}
      {premiumOpen && data.hasPremium && !data.premium && data.premiumPrice !== null && (
        <PremiumDialog
          name={data.name}
          price={data.premiumPrice}
          back={back}
          balance={data.balance}
          busy={buy.isPending}
          onBuy={() => buy.mutate({ passId }, { onSuccess: () => setPremiumOpen(false) })}
          onClose={() => setPremiumOpen(false)}
        />
      )}
      {choice && choiceReward && (
        <ChoiceDialog
          options={viewReward(choiceReward).options ?? []}
          busy={claim.isPending}
          onPick={(itemId) => claim.mutate({ passId, level: choice.level, track: choice.track, choice: itemId }, { onSuccess: () => setChoice(null) })}
          onClose={() => setChoice(null)}
        />
      )}
    </PassThemeProvider>
  )
}