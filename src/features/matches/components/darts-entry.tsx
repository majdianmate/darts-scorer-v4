import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { checkDarts, dartPoints, MULTS, segmentProblem, type Cell, type Mult, type OutMode, type Visit } from '../lib/visit-input'
import { DartSegment } from './dart-segment'
import { EnterButton, EntryPanel, KeyCap, Message, Tile } from './entry-parts'

interface Props {
  remaining: number
  outMode: OutMode
  /** Az első leütés (szám vagy s / d / t), amivel a panel megnyílt. */
  initial?: string
  onSubmit: (v: Visit) => void
}

const keys = [ArrowLeft, ArrowRight, ArrowUp, ArrowDown]

/**
 * Három nyíl, mindegyiknek értéke és S / D / T szorzója.
 * Balra/jobbra nyíl: lépés a mezők közt · fel/le nyíl vagy s/d/t betű: szorzó · okos ugrás: két számjegy, vagy 3+ egy számjegyre.
 * `withTargets`: felül a célzott, alul a dobott sor (az összpont a dobottból számolódik).
 */
function Darts({ remaining, outMode, initial, onSubmit, withTargets }: Props & { withTargets: boolean }) {
  const total = withTargets ? 6 : 3
  const thrownAt = withTargets ? 3 : 0
  const [texts, setTexts] = useState<string[]>(() => Array(total).fill(''))
  const [mults, setMults] = useState<Mult[]>(() => Array(total).fill('S'))
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  const cell = (i: number): Cell => ({ text: texts[i] ?? '', mult: mults[i] ?? 'S' })
  const thrown = [0, 1, 2].map((j) => cell(thrownAt + j))
  const aimed = withTargets ? [0, 1, 2].map((j) => cell(j)) : null
  const check = checkDarts(thrown, aimed, remaining, outMode)
  const sum = thrown.reduce((s, c) => s + dartPoints(c.text, c.mult), 0)

  const focusAt = (i: number) => refs.current[Math.max(0, Math.min(total - 1, i))]?.focus()
  const setMult = (i: number, m: Mult) => setMults((ms) => ms.map((x, k) => (k === i ? m : x)))
  const cycle = (i: number, dir: 1 | -1) => setMult(i, MULTS[(MULTS.indexOf(mults[i] ?? 'S') + dir + MULTS.length) % MULTS.length] ?? 'S')

  const change = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2)
    setTexts((ts) => ts.map((x, k) => (k === i ? digits : x)))
    const n = Number(digits)
    // 2 számjegy, vagy 1 számjegy ami már csak 0 / 3+ lehet: tovább a következő nyílra.
    if (digits.length === 2 || (digits.length === 1 && (n >= 3 || n === 0))) focusAt(i + 1)
  }

  // A panelt megnyitó első leütés az első mezőbe kerül.
  useEffect(() => {
    focusAt(0)
    if (initial && /^\d$/.test(initial)) change(0, initial)
    else if (initial && /^[sdt]$/i.test(initial)) setMult(0, initial.toUpperCase() as Mult)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const submit = () => {
    if (check.state === 'ok') {
      onSubmit(check.visit)
      return
    }
    const bad = [...Array(total).keys()].find((i) => segmentProblem(texts[i] ?? '', mults[i] ?? 'S'))
    focusAt(bad ?? thrownAt)
  }

  const keyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(i + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(i - 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cycle(i, 1) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); cycle(i, -1) }
    else if (e.key === 'Enter') { e.preventDefault(); submit() }
    else if (e.key === 'Backspace' && !texts[i] && i > 0) { e.preventDefault(); focusAt(i - 1) }
    else if (/^[sdt]$/i.test(e.key)) { e.preventDefault(); setMult(i, e.key.toUpperCase() as Mult) }
  }

  const segments = (offset: number, labelled: boolean) => (
    <div className="grid grid-cols-3 gap-3">
      {[0, 1, 2].map((j) => {
        const i = offset + j
        const c = cell(i)
        const aim = withTargets && offset === thrownAt ? cell(j) : null
        const off = !!aim && !!aim.text && !!c.text && (Number(aim.text) !== Number(c.text) || aim.mult !== c.mult)
        return (
          <div key={i} className="min-w-0 space-y-1.5">
            {labelled && <p className="font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">Dart {j + 1}</p>}
            <DartSegment
              value={c.text}
              mult={c.mult}
              active={active === i}
              problem={!!segmentProblem(c.text, c.mult)}
              label={`${withTargets ? (offset === 0 ? 'Aimed' : 'Thrown') : 'Dart'} ${j + 1}`}
              tag={off ? 'Off target' : undefined}
              inputRef={(el) => { refs.current[i] = el }}
              onValue={(v) => change(i, v)}
              onMult={(m) => setMult(i, m)}
              onFocus={() => setActive(i)}
              onKeyDown={(e) => keyDown(i, e)}
            />
          </div>
        )
      })}
    </div>
  )

  return (
    <EntryPanel
      title={withTargets ? 'Aim. Throw. Repeat.' : 'Dart by dart'}
      hints={<>{keys.map((Icon, i) => <KeyCap key={i}><Icon className="size-3.5" strokeWidth={3} /></KeyCap>)}<span className="ml-2">Esc = close</span></>}
    >
      {withTargets ? (
        <div className="space-y-5">
          <div className="space-y-3">
            <span className="inline-block -rotate-1 border-2 border-[var(--mt-ink)] bg-warning px-2 py-0.5 font-mono text-[11px] font-black uppercase text-[#1F2937]">Aimed at</span>
            {segments(0, false)}
          </div>
          <div className="space-y-3 border-t-2 border-dashed border-foreground/25 pt-5">
            <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Thrown</p>
            {segments(thrownAt, false)}
          </div>
        </div>
      ) : (
        segments(0, true)
      )}

      <div className="flex gap-3">
        <Tile label="Visit total" value={sum} className="flex flex-1 items-center justify-between py-0 [&>p:last-child]:mt-0" />
        <EnterButton onClick={submit} />
      </div>

      <Message check={check} />
    </EntryPanel>
  )
}

export const DartsEntry = (p: Props) => <Darts {...p} withTargets={false} />
export const DartsTargetEntry = (p: Props) => <Darts {...p} withTargets />