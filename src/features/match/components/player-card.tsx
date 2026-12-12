import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { cn } from '#/lib/utils'
import type { StatsView } from '../lib/stats/stat-set'
import type { PlayerView } from '../lib/match-view'
import { PlayerAvatar } from './player-avatar'

interface Props {
  player: PlayerView
  stats?: StatsView
  /** A dobó csapat aktuális játékosa ("UP"). */
  up: boolean
  /** A nem dobó csapat soron következő játékosa ("NEXT"). */
  next: boolean
  interactive: boolean
  onSelect: () => void
  /** A csapat színe (a kiemeléshez) és a rajta olvasható szövegszín. */
  accent: string
  onAccent: string
  /** Igaz: sötét ("ghost") panelen van, hamis: a csapat színére kitöltött panelen. */
  ghost: boolean
  /** ELO Shield: ha a megnéző a játékos tulajdonosa és van pajzsa, a kártya alatt megjelenik a bekapcsoló gomb. */
  shieldOffer?: { count: number; pending: boolean; onUse: () => void }
}

const fmt = (n: number | undefined) => (n && n > 0 ? n.toFixed(1) : '–')

function Stat({ label, value, extra }: { label: string; value: string; extra?: React.ReactNode }) {
  return (
    <span className="block min-w-0">
      <span className="block font-mono text-[10px] font-black uppercase tracking-[0.16em] opacity-60">{label}</span>
      <span className="tp-display flex items-baseline gap-1.5 text-[clamp(1.25rem,3.2cqw,1.9rem)] leading-none tabular-nums">
        {value}
        {extra}
      </span>
    </span>
  )
}

/**
 * Egy játékos a panel alsó részében: nagy avatar, név és az alap statisztikák (meccs-átlag, leg-átlag, ELO).
 * A soron lévő ("UP") kiemelt, a többi halvány. Ha `interactive`, rákattintva ő dob most (hibajavítás).
 * ELO Shield: bekapcsolva a kártyán egy SHIELD címke látszik; a tulajdonosának a kártya alatt gomb van a bekapcsolásra.
 */
export function PlayerCard({ player, stats, up, next, interactive, onSelect, accent, onAccent, ghost, shieldOffer }: Props) {
  const [confirm, setConfirm] = useState(false)
  // A megerősítés pár másodperc után magától visszaáll (véletlen kattintás ellen)
  useEffect(() => {
    if (!confirm) return
    const t = setTimeout(() => setConfirm(false), 4000)
    return () => clearTimeout(t)
  }, [confirm])

  const match = stats && stats.darts.darts ? fmt(stats.average) : '–'
  const leg = stats && stats.legAverage.leg > 0 ? fmt(stats.legAverage.leg) : '–'
  const elo = player.eloAfter ?? player.user?.elo
  const delta = player.eloBefore != null && player.eloAfter != null ? player.eloAfter - player.eloBefore : null
  const lit = up // a kiemelt: tömör háttér

  // sötét panel: tömör = csapatszín; kitöltött panel: tömör = fehér, a többi sötét
  const style = lit ? (ghost ? { background: accent, color: onAccent, borderColor: accent } : undefined) : next && ghost ? { borderColor: accent } : undefined
  const lightBg = lit // tömör (világos) háttéren a zöld/piros sötétebb

  const body = (
    <>
      {player.eloShield && (
        <span className="absolute -top-3 left-3 flex items-center gap-1 border-2 border-black bg-[#2DD4BF] px-2 py-0.5 font-mono text-[11px] font-black leading-tight text-black" title="ELO Shield on: a loss won't cost ELO">
          <ShieldCheck className="size-3.5" strokeWidth={3} /> SHIELD
        </span>
      )}
      {(up || next) && (
        <span className="absolute -top-3 right-3 border-2 border-black bg-warning px-2 py-0.5 font-mono text-[11px] font-black leading-tight text-black">{up ? 'UP' : 'NEXT'}</span>
      )}
      <PlayerAvatar name={player.name} image={player.image} userId={player.userId} guest={!player.userId} size={56} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xl font-black leading-tight">{player.name}</span>
        <span className="mt-2 grid grid-cols-3 gap-3">
          <Stat label="Match" value={match} />
          <Stat label="Leg" value={leg} />
          <Stat
            label="ELO"
            value={elo != null ? String(elo) : '–'}
            extra={
              delta !== null && (
                <span className={cn('font-mono text-xs font-black not-italic', delta >= 0 ? (lightBg ? 'text-emerald-700' : 'text-emerald-400') : lightBg ? 'text-red-700' : 'text-red-400')}>
                  {delta >= 0 ? '+' : ''}{delta}
                </span>
              )
            }
          />
        </span>
      </span>
    </>
  )

  const cls = cn(
    'relative flex w-full min-w-0 items-center gap-4 border-[3px] px-4 py-3.5 text-left',
    ghost
      ? lit
        ? 'shadow-[4px_4px_0_rgba(255,255,255,0.18)]'
        : 'border-white/15 bg-white/[0.04] text-white'
      : lit
        ? 'border-black bg-white text-[#1F2937] shadow-[4px_4px_0_#000]'
        : 'border-black bg-black/80 text-white',
  )

  const card = interactive ? (
    <button type="button" title="Set as the next thrower" onClick={(e) => { e.stopPropagation(); onSelect() }} style={style} className={cn(cls, 'mt-press')}>
      {body}
    </button>
  ) : (
    <div style={style} className={cls}>{body}</div>
  )

  if (!shieldOffer || player.eloShield) return card
  return (
    <div className="min-w-0">
      {card}
      <button
        type="button"
        disabled={shieldOffer.pending}
        onClick={(e) => {
          e.stopPropagation()
          if (!confirm) return setConfirm(true)
          setConfirm(false)
          shieldOffer.onUse()
        }}
        className={cn(
          'mt-press flex w-full items-center justify-center gap-2 border-[3px] border-t-0 px-3 py-2 font-mono text-[11px] font-black uppercase tracking-wider disabled:opacity-60',
          confirm ? 'border-black bg-[#2DD4BF] text-black' : ghost ? 'border-white/15 bg-white/[0.06] text-white' : 'border-black bg-black text-white',
        )}
        title="Your ELO won't drop if you lose this match. The Shield is used up either way."
      >
        <ShieldCheck className="size-4" strokeWidth={3} />
        {confirm ? 'Tap again to use it' : `Use ELO Shield (${shieldOffer.count})`}
      </button>
    </div>
  )
}