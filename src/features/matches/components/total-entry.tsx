import { useEffect, useRef, useState } from 'react'
import { cn } from '#/lib/utils'
import { checkTotal, type OutMode, type Visit } from '../lib/visit-input'
import { EnterButton, EntryPanel, Message, Tile } from './entry-parts'

interface Props {
  remaining: number
  outMode: OutMode
  lastVisit: number | null
  /** Az első leütés, amivel a panel megnyílt. */
  initial?: string
  onSubmit: (v: Visit) => void
}

/** Egyetlen szám: a kör összpontja. "r 140" = a maradék, "f 200" = force (ellenőrzés nélkül). */
export function TotalEntry({ remaining, outMode, lastVisit, initial, onSubmit }: Props) {
  const [text, setText] = useState(initial ?? '')
  const ref = useRef<HTMLInputElement>(null)
  const check = checkTotal(text, remaining, outMode)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
  }, [])

  const submit = () => {
    if (check.state !== 'ok') { ref.current?.focus(); return }
    onSubmit(check.visit)
  }

  return (
    <EntryPanel title="Your visit" hints={<span>R = remaining · F = force · Esc = close</span>}>
      <div className="grid grid-cols-[auto_1fr] gap-3">
        <Tile label="Remaining" value={remaining} />
        <Tile label="Last visit" value={lastVisit ?? '–'} />
      </div>

      <div className="flex gap-3">
        <input
          ref={ref}
          value={text}
          autoComplete="off"
          placeholder="60"
          aria-label="Visit total"
          aria-invalid={check.state === 'error'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submit() } }}
          className={cn(
            'h-16 min-w-0 flex-1 rounded-md border-2 bg-card px-4 text-3xl font-black tabular-nums text-foreground outline-none placeholder:text-muted-foreground/40 focus:ring-4',
            check.state === 'error' ? 'border-red-500 bg-red-500/10 focus:ring-red-500/40' : 'border-[var(--mt-ink)] focus:ring-[#2DD4BF]',
          )}
        />
        <EnterButton onClick={submit} />
      </div>

      <Message check={check} />
    </EntryPanel>
  )
}