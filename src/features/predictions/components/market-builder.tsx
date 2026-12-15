import { useState } from 'react'
import { OP_LABELS } from '../lib/checkout/size'
import type { Op } from '../lib/checkout/size'
import { isValidMarket, KIND_INFO, marketKinds } from '../lib/sim/markets'
import type { Market, MarketKind, Subject } from '../lib/sim/markets'

const FIELD = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'

interface Props {
  names: { a: string; b: string }
  legsToWin: number
  onAdd: (market: Market) => void
}

/** Új piac összeállítása: kire (meccs / A / B), mi (a szabály szerint engedélyezett fajták), feltétel és érték. */
export function MarketBuilder({ names, legsToWin, onAdd }: Props) {
  const [subject, setSubject] = useState<Subject>('A')
  const [kindRaw, setKind] = useState<MarketKind>('highestCheckout')
  const [opRaw, setOp] = useState<Op>('>=')
  const [x, setX] = useState('100')
  const [y, setY] = useState('0')

  // Játékos-piacnál a csapat 1 fős (egy-egy elleni meccs), ezért van "winner"; csapatos meccsnél ez a csapatra szól.
  const kinds = marketKinds(subject === 'match' ? 'match' : 'player', 1)
  const kind = kinds.includes(kindRaw) ? kindRaw : (kinds[0] ?? 'highestCheckout')
  const info = KIND_INFO[kind]
  const op = info.ops.includes(opRaw) ? opRaw : (info.ops[0] ?? '=')
  const market: Market = { kind, subject, op, x: kind === 'winner' ? 0 : Number(x), y: Number(y) }
  const valid = isValidMarket(market, legsToWin)

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_5rem_7rem_auto]">
      <label className="block text-sm font-bold">
        For
        <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className={FIELD}>
          <option value="A">{names.a}</option>
          <option value="B">{names.b}</option>
          <option value="match">Match</option>
        </select>
      </label>
      <label className="block text-sm font-bold">
        Market
        <select value={kind} onChange={(e) => setKind(e.target.value as MarketKind)} className={FIELD}>
          {kinds.map((k) => (
            <option key={k} value={k}>
              {KIND_INFO[k].label}
            </option>
          ))}
        </select>
      </label>
      {kind !== 'winner' && kind !== 'legScore' && (
        <label className="block text-sm font-bold">
          Is
          <select value={op} onChange={(e) => setOp(e.target.value as Op)} className={FIELD}>
            {info.ops.map((o) => (
              <option key={o} value={o}>
                {OP_LABELS[o]}
              </option>
            ))}
          </select>
        </label>
      )}
      {kind !== 'winner' && (
        <label className="block text-sm font-bold">
          {kind === 'legScore' ? `${names.a} legs` : `Value${info.unit ? ` (${info.unit})` : ''}`}
          <input type="number" min={info.min} max={info.max} step={info.step} value={x} onChange={(e) => setX(e.target.value)} className={FIELD} />
        </label>
      )}
      {kind === 'legScore' && (
        <label className="block text-sm font-bold">
          {names.b} legs
          <input type="number" min={0} max={info.max} step={1} value={y} onChange={(e) => setY(e.target.value)} className={FIELD} />
        </label>
      )}
      <div className="flex items-end">
        <button type="button" disabled={!valid} onClick={() => onAdd(market)} className="brut-sm brut-press rounded-xl bg-warning px-4 py-1.5 font-black uppercase text-black disabled:opacity-40">
          Add
        </button>
      </div>
    </div>
  )
}
