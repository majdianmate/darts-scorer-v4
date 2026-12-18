import { motion } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { cn } from '#/lib/utils'
import type { BetView } from '../lib/bet-view'
import '../bets.css'
import { HatchTile } from './hatch-tile'

export type SlipSide = 'AGREE' | 'AGAINST'

interface Props {
  bet: BetView
  selected: boolean
  /** A kiválasztott oldal (a slipben), ha ez a sor van kijelölve. */
  side: SlipSide
  /** Csak a sort jelöli ki (a "Why?" link); `side` nélkül az oldalt nem állítja. */
  onSelect: (side?: SlipSide) => void
}

const x = (n: number) => `×${n.toFixed(2)}`

/** Egy piac sora: az állítás, az esély + "Why?", a saját tétem és az IGEN / NEM csempe a szorzóval. */
export function MarketRow({ bet, selected, side, onSelect }: Props) {
  const p = bet.model?.p ?? null
  const done = bet.status !== 'OPEN'
  const reduce = useReduceMotion()
  // az épp most felvett piac beúszik és aranyra villan; a saját aktív tétem sora halkan pulzál
  const fresh = Date.now() - new Date(bet.createdAt).getTime() < 20_000
  const live = bet.my?.status === 'ACTIVE' && bet.status === 'OPEN'
  return (
    // A teljes kártya kattintható: kijelöli a piacot (a grafikon és a szelvény megnyílik); a Yes / No csempe emellett az oldalt is állítja
    <motion.li
      layout={reduce ? false : 'position'}
      initial={fresh && !reduce ? { opacity: 0, y: -24, backgroundColor: '#FACC15' } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      onClick={() => onSelect()}
      className={cn('mt-box-sm flex cursor-pointer flex-wrap items-center justify-between gap-3 p-4', selected ? 'bg-[#3a2f14]' : 'bg-card hover:bg-muted', live && !reduce && 'bet-live')}
    >
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-xl font-black leading-tight">{bet.claim}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs font-black uppercase text-muted-foreground">
          {p !== null && <span>{Math.round(p * 100)}% likely</span>}
          {selected ? (
            <span className="text-foreground">Chart shown</span>
          ) : (
            <button type="button" onClick={(e) => { e.stopPropagation(); onSelect() }} className="underline">Why?</button>
          )}
          {bet.my && (
            <span className="inline-flex items-center gap-1 text-foreground">
              You: {bet.my.side === 'AGREE' ? 'Yes' : 'No'} <WolframIcon className="size-3.5" /> {formatWolfram(bet.my.stake)} W
            </span>
          )}
          {bet.status === 'SETTLED' && bet.winningSide && <span className="text-foreground">{bet.winningSide === 'AGREE' ? 'Yes' : 'No'} won</span>}
        </p>
      </div>
      <div className="grid w-52 shrink-0 grid-cols-2 gap-2">
        <HatchTile label="Yes" disabled={done} on={selected && side === 'AGREE'} onClick={() => onSelect('AGREE')}>{x(bet.multiplierAgree)}</HatchTile>
        <HatchTile label="No" disabled={done} on={selected && side === 'AGAINST'} tone="warning" onClick={() => onSelect('AGAINST')}>{x(bet.multiplierAgainst)}</HatchTile>
      </div>
    </motion.li>
  )
}
