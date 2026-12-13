import type { ReactNode } from 'react'
import { resolveControl, type Control, type ControlCtx, type SettingDef } from '../settings/define'
import { Segmented, Stepper, Switch, type SegOption } from './segmented'

/** Egy beállítás sora: felirat (és súgó) balra, a vezérlő jobbra. */
export function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="@container border-b-2 border-dashed border-foreground/20 py-5 last:border-0">
      <div className="grid items-center gap-3 @xl:grid-cols-[190px_1fr]">
        <div>
          <p className="text-base font-black uppercase leading-tight">{label}</p>
          {hint && <p className="mt-1 text-sm font-medium normal-case text-muted-foreground">{hint}</p>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}

interface ControlProps {
  label: string
  control: Control<unknown>
  value: unknown
  onChange: (value: unknown) => void
  disabled?: boolean
}

/**
 * Egy vezérlő a `control` leírás szerint: gombsor (tabok), kapcsoló, léptető, vagy kapcsoló + léptető.
 * Új beállításhoz nem kell új komponens, csak a regiszterbe felvenni; új vezérlő-fajtához egy új ág ide és a `Control` típusba.
 */
export function SettingControl({ label, control: c, value, onChange, disabled }: ControlProps) {
  // A kapcsoló és a léptető nem ismeri a tiltást: zárolva halványan, kattinthatatlanul jelenik meg
  const lock = (node: ReactNode) => (disabled ? <div aria-disabled className="pointer-events-none inline-block opacity-50">{node}</div> : node)

  switch (c.kind) {
    case 'switch':
      return lock(<Switch label={label} checked={Boolean(value)} onChange={onChange} />)
    case 'stepper':
      return lock(<Stepper label={label} value={Number(value)} min={c.min} max={c.max} step={c.step} onChange={onChange} />)
    case 'optionalStepper': {
      const on = typeof value === 'number'
      return lock(
        <div className="flex flex-wrap items-center gap-3">
          <Switch label={label} checked={on} onChange={(v) => onChange(v ? c.initial : null)} />
          {on && (
            <>
              {c.prefix && <span className="text-sm font-black uppercase">{c.prefix}</span>}
              <Stepper label={label} value={value} min={c.min} max={c.max} onChange={onChange} />
              {c.unit && <span className="text-sm font-black uppercase">{c.unit}</span>}
            </>
          )}
        </div>,
      )
    }
    case 'segmented':
      return <Segmented small={c.small} label={label} value={value as string | number} onChange={onChange} disabled={disabled} options={c.options as SegOption<string | number>[]} />
  }
}

interface RowProps {
  def: SettingDef
  /** A regiszter jelenlegi értékei (a láthatósághoz és a vezérlő környezetéhez). */
  values: Record<string, unknown>
  ctx: ControlCtx
  value: unknown
  onChange: (value: unknown) => void
  locked?: boolean
  /** A zárolás oka, zárolt sornál a súgó helyén. */
  lockReason?: string
}

/** A regiszter egy beállításának teljes sora: elrejti, ha a `visible` szerint nem kell, és feloldja a vezérlőt. */
export function SettingRow({ def, values, ctx, value, onChange, locked, lockReason }: RowProps) {
  if (def.visible && !def.visible(values)) return null
  return (
    <Row label={def.label} hint={locked ? lockReason : def.hint}>
      <SettingControl label={def.label} control={resolveControl(def.control, ctx)} value={value} onChange={onChange} disabled={locked} />
    </Row>
  )
}