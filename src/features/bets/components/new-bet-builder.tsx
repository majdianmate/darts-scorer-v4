import { useMemo, useState } from 'react'
import { cn } from '#/lib/utils'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { useOpenBet } from '../hooks/use-bet-actions'
import type { BetView } from '../lib/bet-view'
import { describeClaim, METRICS, METRICS_FOR, OP_LABEL, OPS, type Metric, type Op, type SubjectKind } from '../lib/claim'
import { BET_MIN, maxStake } from '../lib/limits'
import { oddsFor, winnerPayout } from '../lib/odds'
import { StakePicker } from './stake-picker'
import { useOddsContext } from '../hooks/use-odds-context'

export interface BuilderTeam {
  id: string
  name: string
  color: string
  players: { id: string; name: string }[]
}

interface Subject {
  kind: SubjectKind
  id: string | null
  name: string
}

const chip = (on: boolean) => cn('mt-box-sm mt-press px-3 py-2 text-sm font-black uppercase', on ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground')
const Step = ({ n, children }: { n: number; children: string }) => <p className="mb-2 font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">{n} · {children}</p>

/** Új állítás: alany (meccs / csapat / játékos, szétbontva) → metrika → határ → TRUE / FALSE → tét. */
export function NewBetBuilder({ matchId, teams, existing, onDone }: { matchId: string; teams: BuilderTeam[]; existing: BetView[]; onDone: () => void }) {
  const { data: wallet } = useWallet()
  const place = useOpenBet()
  const balance = wallet?.balance ?? 0

  const [subject, setSubject] = useState<Subject>({ kind: 'MATCH', id: null, name: 'Match' })
  const [metric, setMetric] = useState<Metric>(METRICS_FOR.MATCH[0] as Metric)
  const [op, setOp] = useState<Op>('>=')
  const [line, setLine] = useState<number>(METRICS[metric].start)
  const [side, setSide] = useState<'AGREE' | 'AGAINST'>('AGREE')
  const [stake, setStake] = useState(BET_MIN)

  const def = METRICS[metric]
  const amount = Math.min(Math.max(stake, BET_MIN), Math.max(maxStake(balance), BET_MIN))

  const pick = (s: Subject) => {
    setSubject(s)
    // A metrika csak az új alanyhoz valóra marad
    if (!METRICS_FOR[s.kind].includes(metric)) {
      const next = METRICS_FOR[s.kind][0] as Metric
      setMetric(next)
      setLine(METRICS[next].start)
    }
  }
  const pickMetric = (m: Metric) => {
    setMetric(m)
    setLine(METRICS[m].start)
  }

  const claim = describeClaim({ kind: subject.kind, subjectName: subject.name, metric, op: def.numeric ? op : null, line: def.numeric ? line : null })
  // Ha ez az állítás már nyitva van, csatlakozunk hozzá
  const match = useMemo(
    () =>
      existing.find(
        (b) =>
          b.status === 'OPEN' &&
          b.subjectKind === subject.kind &&
          (subject.kind === 'TEAM' ? b.teamId === subject.id : subject.kind === 'PLAYER' ? b.playerId === subject.id : true) &&
          b.metric === metric &&
          (b.op ?? null) === (def.numeric ? op : null) &&
          (b.line ?? null) === (def.numeric ? line : null),
      ),
    [existing, subject, metric, op, line, def.numeric],
  )
  // Szorzók: ha a fogadás már létezik, a rögzített; különben a statisztikából számolt (a határral együtt változik)
  const { data: oddsCtx } = useOddsContext(matchId, subject.kind, subject.id, metric)
  const odds = useMemo(() => oddsFor(metric, def.numeric ? op : null, def.numeric ? line : null, subject.kind, oddsCtx ?? {}), [metric, def.numeric, op, line, subject.kind, oddsCtx])
  const multAgree = match ? match.multiplierAgree : odds.agree
  const multAgainst = match ? match.multiplierAgainst : odds.against
  const mult = side === 'AGREE' ? multAgree : multAgainst
  const sideStake = match ? (side === 'AGREE' ? match.agree.stake : match.against.stake) : 0
  const opposingStake = match ? (side === 'AGREE' ? match.against.stake : match.agree.stake) : 0
  const payout = winnerPayout(amount, mult, sideStake + amount, opposingStake)
  const canAfford = maxStake(balance) >= BET_MIN
  const bump = (d: number) => setLine((l) => Math.min(def.max, Math.max(def.min, Math.round((l + d * def.step) * 10) / 10)))

  const submit = () =>
    place.mutate(
      { matchId, kind: subject.kind, subjectId: subject.id ?? undefined, metric, op: def.numeric ? op : undefined, line: def.numeric ? line : undefined, side, stake: amount },
      { onSuccess: onDone },
    )

  return (
    <div className="space-y-5">
      <div>
        <Step n={1}>Subject</Step>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip(subject.kind === 'MATCH')} onClick={() => pick({ kind: 'MATCH', id: null, name: 'Match' })}>Match</button>
          </div>
          <div>
            <p className="mb-1 font-mono text-[10px] font-black uppercase text-muted-foreground">Teams</p>
            <div className="flex flex-wrap gap-2">
              {teams.map((t) => (
                <button key={t.id} type="button" className={cn(chip(subject.kind === 'TEAM' && subject.id === t.id), 'inline-flex items-center gap-2')} onClick={() => pick({ kind: 'TEAM', id: t.id, name: t.name })}>
                  <span className="size-3 rounded-sm border-2 border-black" style={{ background: t.color }} /> {t.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 font-mono text-[10px] font-black uppercase text-muted-foreground">Players</p>
            <div className="space-y-2">
              {teams.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black uppercase text-muted-foreground">
                    <span className="size-2.5 rounded-sm border-2 border-black" style={{ background: t.color }} /> {t.name}
                  </span>
                  {t.players.map((p) => (
                    <button key={p.id} type="button" className={chip(subject.kind === 'PLAYER' && subject.id === p.id)} onClick={() => pick({ kind: 'PLAYER', id: p.id, name: p.name })}>
                      {p.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <Step n={2}>Metric</Step>
        <div className="flex flex-wrap gap-2">
          {METRICS_FOR[subject.kind].map((m) => (
            <button key={m} type="button" className={chip(metric === m)} onClick={() => pickMetric(m)}>{METRICS[m].label}</button>
          ))}
        </div>
      </div>

      {def.numeric && (
        <div>
          <Step n={3}>Line</Step>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex">
              {OPS.map((o) => (
                <button key={o} type="button" aria-label={`Operator ${OP_LABEL[o]}`} onClick={() => setOp(o)} className={cn('mt-box-sm w-10 py-2 font-mono text-lg font-black', op === o ? 'bg-primary text-primary-foreground' : 'bg-card')}>
                  {OP_LABEL[o]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Decrease" onClick={() => bump(-1)} className="mt-box-sm mt-press size-10 bg-card text-xl font-black">−</button>
              <input
                type="number"
                step={def.step}
                min={def.min}
                max={def.max}
                value={line}
                onChange={(e) => setLine(Math.min(def.max, Math.max(def.min, Number(e.target.value) || 0)))}
                aria-label="Line"
                className="mt-box-sm w-24 bg-background px-3 py-2 text-center font-mono text-lg font-black tabular-nums"
              />
              <button type="button" aria-label="Increase" onClick={() => bump(1)} className="mt-box-sm mt-press size-10 bg-card text-xl font-black">+</button>
            </div>
          </div>
        </div>
      )}

      <div>
        <Step n={def.numeric ? 4 : 3}>Side</Step>
        <div className="flex gap-2">
          <button type="button" className={chip(side === 'AGREE')} onClick={() => setSide('AGREE')}>True <span className="ml-1 font-mono text-xs">×{multAgree.toFixed(2)}</span></button>
          <button type="button" className={cn(chip(side === 'AGAINST'), side === 'AGAINST' && 'bg-warning')} onClick={() => setSide('AGAINST')}>False <span className="ml-1 font-mono text-xs">×{multAgainst.toFixed(2)}</span></button>
        </div>
        <p className="mt-2 font-mono text-[10px] font-bold uppercase text-muted-foreground">True: the claim comes true · False: it doesn’t · the bolder the claim, the higher the multiplier</p>
      </div>

      <div>
        <Step n={def.numeric ? 5 : 4}>Stake</Step>
        <StakePicker value={stake} onChange={setStake} balance={balance} />
      </div>

      <div className="mt-box bg-muted p-4">
        <p className="text-lg font-black uppercase">“{claim}” — {side === 'AGREE' ? 'True' : 'False'}</p>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-black">
          Multiplier <span className="rounded-sm border-2 border-black bg-card px-2 py-0.5 font-mono">×{mult.toFixed(2)}</span> · pays {formatWolfram(payout)}
        </p>
        {match && <p className="mt-1 text-sm font-bold text-muted-foreground">This bet exists — join it.</p>}
        <button
          type="button"
          disabled={place.isPending || !canAfford}
          onClick={submit}
          className={cn('mt-box-sm mt-press mt-3 w-full px-5 py-3 text-lg font-black uppercase disabled:opacity-60', match ? 'bg-primary text-primary-foreground' : 'bg-warning text-[#1F2937]')}
        >
          {place.isPending ? 'Placing…' : match ? 'Join this bet' : 'Place bet'}
        </button>
      </div>
    </div>
  )
}