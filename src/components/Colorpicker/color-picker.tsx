import { useEffect, useId, useState } from 'react'
import { Check, Pipette } from 'lucide-react'
import { cn } from '#/lib/utils'
import { CLUB_COLORS, onColor } from '#/features/clubs/lib/colors'

interface Props {
  value: string
  onChange: (hex: string) => void
  presets?: readonly string[]
  label?: string
}

const HEX = /^#[0-9A-Fa-f]{6}$/

/** "#abc" → "#aabbcc"; érvénytelen → null */
function normalize(input: string): string | null {
  const s = input.trim().replace(/^#?/, '#')
  if (/^#[0-9A-Fa-f]{3}$/.test(s)) return '#' + [...s.slice(1)].map((c) => c + c).join('').toUpperCase()
  return HEX.test(s) ? s.toUpperCase() : null
}

export function ColorPicker({ value, onChange, presets = CLUB_COLORS, label = 'Color' }: Props) {
  const inputId = useId()
  const [draft, setDraft] = useState(value.replace('#', ''))
  const [invalid, setInvalid] = useState(false)

  // Ha kívülről változik az érték (paletta, színválasztó), a beírt szöveg is kövesse
  useEffect(() => {
    setDraft(value.replace('#', '').toUpperCase())
    setInvalid(false)
  }, [value])

  const commit = (text: string) => {
    setDraft(text)
    const hex = normalize(text)
    setInvalid(text.length > 0 && !hex && text.replace('#', '').length >= 6)
    if (hex) onChange(hex)
  }

  return (
    <div role="group" aria-label={label} className="cl-brut bg-card p-4">
      <div className="flex flex-wrap items-stretch gap-3">
        {/* Nagy minta */}
        <div
          className="cl-brut-sm grid h-14 min-w-28 flex-1 place-items-center text-sm font-black uppercase"
          style={{ background: value, color: onColor(value) }}
          aria-hidden
        >
          {value.toUpperCase()}
        </div>

        {/* Hex kód */}
        <div className="flex items-stretch">
          <span className="cl-brut-sm grid place-items-center border-r-0 bg-muted px-3 text-lg font-black">#</span>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => commit(e.target.value.replace(/[^0-9a-fA-F#]/g, '').slice(0, 7))}
            onBlur={() => { setDraft(value.replace('#', '').toUpperCase()); setInvalid(false) }}
            maxLength={7}
            spellCheck={false}
            inputMode="text"
            aria-label="Hex color"
            aria-invalid={invalid}
            placeholder="0D9488"
            className={cn(
              'cl-brut-sm w-28 bg-card px-3 font-mono text-lg font-black uppercase focus:outline-none focus:ring-4 focus:ring-primary/40',
              invalid && 'ring-4 ring-destructive/50',
            )}
          />
        </div>

        {/* Tetszőleges szín: a böngésző saját választója */}
        <label className="cl-brut-sm cl-press relative inline-flex cursor-pointer items-center gap-2 bg-primary px-4 font-black uppercase text-primary-foreground focus-within:ring-4 focus-within:ring-primary/40">
          <Pipette className="size-5" strokeWidth={3} /> Pick
          <input
            type="color"
            value={HEX.test(value) ? value : '#000000'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label="Choose any color"
          />
        </label>
      </div>

      {/* Paletta */}
      <div role="radiogroup" aria-label={`${label} presets`} className="mt-4 flex flex-wrap gap-3">
        {presets.map((c) => {
          const selected = c.toLowerCase() === value.toLowerCase()
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={c}
              onClick={() => onChange(c)}
              className={cn(
                'cl-brut-sm cl-press grid size-11 place-items-center',
                selected && 'ring-4 ring-primary ring-offset-2 ring-offset-background',
              )}
              style={{ background: c, color: onColor(c) }}
            >
              {selected && <Check className="size-5" strokeWidth={4} />}
            </button>
          )
        })}
      </div>

      {invalid && <p role="alert" className="mt-3 text-sm font-bold text-destructive">Enter a 6-digit hex color, e.g. 0D9488.</p>}
    </div>
  )
}