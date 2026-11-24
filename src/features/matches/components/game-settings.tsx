import type { ReactNode } from 'react'
import type { MatchSettings } from '../lib/new-match-state'
import { SectionHead } from './section-head'
import { Segmented, Stepper, Switch } from './segmented'

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-3 border-b-2 border-dashed border-foreground/20 py-5 last:border-0 sm:grid-cols-[190px_1fr]">
      <div>
        <p className="text-base font-black uppercase leading-tight">{label}</p>
        {hint && <p className="mt-1 text-sm font-medium normal-case text-muted-foreground">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

interface Props {
  settings: MatchSettings
  onChange: (s: MatchSettings) => void
  teamNames: string[]
  /** A kezdő beállítása (meccs közben nem módosítható, ilyenkor elrejtjük). */
  showStarter?: boolean
  /** A kezdőpont és az in mód zárolása (az első kör után). */
  lockStart?: boolean
  /** A kiszálló-kérdezés és a pontszám-animáció kapcsolói. */
  showAssist?: boolean
}

export function GameSettings({ settings: s, onChange, teamNames, showStarter = true, lockStart = false, showAssist = true }: Props) {
  const set = <K extends keyof MatchSettings>(key: K, value: MatchSettings[K]) => onChange({ ...s, [key]: value })
  const setFormat = (format: MatchSettings['format']) =>
    onChange({ ...s, format, legs: format === 'BEST_OF' && s.legs % 2 === 0 ? Math.min(21, s.legs + 1) : s.legs })
  const lockHint = lockStart ? 'Locked after the first visit' : undefined

  return (
    <section className="mt-box bg-card">
      <SectionHead n="01" title="Game" filled />
      <div className="px-5">
        <Row label="Game" hint={lockHint}>
          <Segmented label="Starting score" value={s.startingScore} onChange={(v) => set('startingScore', v)} disabled={lockStart}
            options={[301, 501, 701, 1001].map((n) => ({ value: n as MatchSettings['startingScore'], label: String(n) }))} />
        </Row>
        <Row label="Start" hint={lockHint}>
          <Segmented label="Start" value={s.inMode} onChange={(v) => set('inMode', v)} disabled={lockStart}
            options={[{ value: 'STRAIGHT', label: 'Straight in' }, { value: 'DOUBLE', label: 'Double in' }]} />
        </Row>
        <Row label="Finish">
          <Segmented label="Finish" value={s.outMode} onChange={(v) => set('outMode', v)}
            options={[{ value: 'DOUBLE', label: 'Double out' }, { value: 'STRAIGHT', label: 'Straight' }, { value: 'MASTER', label: 'Master out' }]} />
        </Row>
        <Row label="Format" hint={s.sets ? 'Legs in each set' : undefined}>
          <div className="flex flex-wrap items-center gap-3">
            <Segmented label="Format" value={s.format} onChange={setFormat}
              options={[{ value: 'FIRST_TO', label: 'First to' }, { value: 'BEST_OF', label: 'Best of' }]} />
            <Stepper label="Legs" value={s.legs} min={1} max={21} step={s.format === 'BEST_OF' ? 2 : 1} onChange={(v) => set('legs', v)} />
            <span className="text-sm font-black uppercase">Legs</span>
          </div>
        </Row>
        <Row label="Sets">
          <div className="flex flex-wrap items-center gap-3">
            <Switch label="Sets" checked={s.sets} onChange={(v) => set('sets', v)} />
            {s.sets && (
              <>
                <span className="text-sm font-black uppercase">First to</span>
                <Stepper label="Sets to win" value={s.setsToWin} min={1} max={11} onChange={(v) => set('setsToWin', v)} />
                <span className="text-sm font-black uppercase">Sets</span>
              </>
            )}
          </div>
        </Row>
        {showStarter && (
          <Row label="Starter">
            <div className="flex flex-wrap items-center gap-3">
              <Segmented label="Starter" value={s.starter} onChange={(v) => set('starter', v)}
                options={[{ value: 'RANDOM', label: 'Random' }, { value: 'BULL_OFF', label: 'Bull-off' }, { value: 'PICK', label: 'Pick' }]} />
              {s.starter === 'PICK' && (
                <Segmented small label="Starting team" value={Math.min(s.startingTeam, teamNames.length - 1)} onChange={(v) => set('startingTeam', v)}
                  options={teamNames.map((n, i) => ({ value: i, label: n.trim() || `Team ${i + 1}` }))} />
              )}
            </div>
          </Row>
        )}
        {showAssist && (
          <>
            <Row label="Checkout darts" hint="On a checkout, ask how many darts you threw and how many at the finish (total entry).">
              <Switch label="Checkout darts" checked={s.askCheckout ?? true} onChange={(v) => set('askCheckout', v)} />
            </Row>
            <Row label="Big score" hint="Show the visit's score full screen, with one confetti per point.">
              <Switch label="Big score" checked={s.celebrate ?? true} onChange={(v) => set('celebrate', v)} />
            </Row>
          </>
        )}
      </div>
    </section>
  )
}