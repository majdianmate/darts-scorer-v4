import { useEffect, useMemo, useRef, useState } from 'react'
import { useMedia } from '#/components/Sidebar/use-media'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { ClaimCeremony } from '../components/claim-ceremony'
import { HaulCeremony } from '../components/haul-ceremony'
import type { HaulData } from '../components/haul-ceremony'
import { ceremonyOf, type CeremonyData } from '../lib/claim-ceremony'
import { ChoiceDialog } from '../components/choice-dialog'
import { ExclusivePreview } from '../components/exclusive-preview'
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
 * alul a görgethető jutalomsáv. Nem görget lefelé (csak a sáv oldalra). A kártya szeme felugró ablakban mutatja a tételt az animációjával.
 * A színeket a pass témája adja (`lib/passes.ts`).
 */
export function PassPage({ passId, onSwitch }: Props) {
  const { data, isPending, error } = usePass(passId)
  const claim = useClaimReward()
  const claimAll = useClaimAll()
  const buy = useBuyPremium()
  const [picked, setPicked] = useState<Selection | null>(null)
  const [choice, setChoice] = useState<Selection | null>(null)
  const [premiumOpen, setPremiumOpen] = useState(false)
  // Az átvétel-animáció (a szerver visszaigazolása után indul)
  const [ceremony, setCeremony] = useState<CeremonyData | null>(null)
  const [haul, setHaul] = useState<HaulData | null>(null)
  // A kártya szeme: a jutalom tétele(i) a saját animációjukkal / váltásukkal
  const [look, setLook] = useState<Selection | null>(null)
  // Telefonon nincs hely a háttérnek: a részletek felugró ablakban nyílnak (a kártyára koppintva)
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

  // Alapból: az első átvehető jutalom (a kezdő ajándék, a 0. szint is), különben a következő a free sávban
  const first = useMemo<Selection | null>(() => {
    if (!data) return null
    const def = passDef(passId)
    for (let level = 0; level <= def.maxLevel; level++) for (const track of ['FREE', 'PREMIUM'] as const) { const r = def.rewards[track][level]; if (r && r.kind !== 'soon' && cardState(data, track, level) === 'claimable') return { track, level } }
    return { track: 'FREE', level: Math.min(def.maxLevel, data.level + 1) }
  }, [data, passId])

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load the pass.'}</p>

  const selected = picked ?? first!
  const def = passDef(passId)
  const back = Object.values(def.rewards.PREMIUM).reduce((n, r) => n + (r.kind === 'wolfram' ? r.amount : 0), 0)
  const busyKey = claim.isPending && claim.variables ? `${claim.variables.track}:${claim.variables.level}` : null

  const runClaim = (s: Selection, choiceId?: string, after?: () => void) => {
    const from = document.querySelector<HTMLElement>(`[data-claim-card="${s.track}:${s.level}"]`)?.getBoundingClientRect() ?? null
    claim.mutate(
      { passId, level: s.level, track: s.track, ...(choiceId ? { choice: choiceId } : {}) },
      { onSuccess: (m) => { setCeremony({ ...ceremonyOf(m.summary), from }); after?.() } },
    )
  }
  const doClaim = (s: Selection) => {
    const reward = def.rewards[s.track][s.level]
    if (reward?.kind === 'choice') setChoice(s)
    else runClaim(s)
  }
  const choiceReward = choice ? def.rewards[choice.track][choice.level] : undefined

  // A szem: a jutalom tételei (választósnál mind) a saját lejátszójukkal; ha nincs tétel (Wolfram, boost ...), csak kijelöli
  const rewardAt = (s: Selection) => def.rewards[s.track][s.level]
  const lookView = look && rewardAt(look) ? viewReward(rewardAt(look)!) : null
  const lookItems = look && lookView ? (lookView.options ?? (lookView.item ? [lookView.item] : [])).map((item) => ({ track: look.track, level: look.level, item })) : []
  const onPreview = (s: Selection) => {
    setPicked(s)
    const r = rewardAt(s)
    const v = r ? viewReward(r) : null
    if (v?.item || v?.options?.length) setLook(s)
    else if (!wide) setSheet(true)
  }

  return (
    <PassThemeProvider passId={passId} className="clubs w-full overflow-hidden" setEl={fill.setEl} style={fill.style}>
      <div ref={root} className="flex h-full flex-col overflow-hidden">
        <div className={cn('dp-stage flex min-h-0 flex-col', data.hasPremium ? 'md:flex-[40_1_0%]' : 'md:flex-[64_1_0%]')}>
          <PassHeader state={data} busy={claimAll.isPending} onClaimAll={() => claimAll.mutate({ passId }, { onSuccess: (r) => { if (r.count > 0) setHaul({ kind: 'haul', count: r.count, wolfram: r.wolfram, items: r.items, from: null }) } })} onPremium={() => setPremiumOpen(true)} onSwitch={onSwitch} />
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
          onPreview={onPreview}
        />
      </div>

      {sheet && !wide && (
        <Modal title="Preview" onClose={() => setSheet(false)}>
          <PassStage compact state={data} selected={selected} busy={claim.isPending} onClaim={() => doClaim(selected)} onPremium={() => setPremiumOpen(true)} />
        </Modal>
      )}
      {look && lookItems.length > 0 && <ExclusivePreview items={lookItems} initial={0} onClose={() => setLook(null)} />}
      {premiumOpen && data.hasPremium && !data.premium && !data.ended && data.premiumPrice !== null && (
        <PremiumDialog
          name={data.name}
          price={data.premiumPrice}
          back={back}
          balance={data.balance}
          busy={buy.isPending}
          onBuy={() => buy.mutate({ passId }, { onSuccess: () => { setPremiumOpen(false); setHaul({ kind: 'premium', name: data.name, from: null }) } })}
          onClose={() => setPremiumOpen(false)}
        />
      )}
      {choice && choiceReward && (
        <ChoiceDialog
          options={viewReward(choiceReward).options ?? []}
          busy={claim.isPending}
          onPick={(itemId) => runClaim(choice, itemId, () => setChoice(null))}
          onClose={() => setChoice(null)}
        />
      )}
      {ceremony && <ClaimCeremony data={ceremony} onDone={() => setCeremony(null)} />}
      {haul && <HaulCeremony data={haul} onDone={() => setHaul(null)} />}
    </PassThemeProvider>
  )
}