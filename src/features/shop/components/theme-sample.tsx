import { readableOn, type Palette } from '../lib/themes'

/**
 * Egy téma előnézete: egy mini app-minta a téma három színével (felső sáv = deep, nagy szám és gomb = primary, jelvény és pöttyök = accent).
 * A színeket közvetlenül kapja (nem a CSS-változókból), ezért az app saját színét nem érinti, és bárhol, bármilyen méretben használható.
 */
export function ThemeSample({ palette }: { palette: Palette }) {
  const onPrimary = readableOn(palette.primary)
  const onDeep = readableOn(palette.deep)
  const onAccent = readableOn(palette.accent)
  return (
    <span className="block w-32 overflow-hidden rounded-md border-[3px] border-[#0B1220] bg-[#111827] text-left" aria-hidden>
      <span className="flex items-center justify-between px-1.5 py-1" style={{ background: palette.deep, color: onDeep }}>
        <span className="font-mono text-[7px] font-black uppercase tracking-wider">Darts</span>
        <span className="flex gap-[2px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-[5px] rounded-full" style={{ background: i === 0 ? palette.accent : onDeep, opacity: i === 0 ? 1 : 0.45 }} />
          ))}
        </span>
      </span>
      <span className="flex items-stretch gap-1.5 p-1.5">
        <span className="flex flex-1 flex-col items-center justify-center rounded-[3px] py-1" style={{ background: palette.primary, color: onPrimary }}>
          <span className="cl-display text-[19px] leading-none tabular-nums">170</span>
          <span className="font-mono text-[6px] font-black uppercase tracking-wider opacity-80">Checkout</span>
        </span>
        <span className="flex flex-col justify-between gap-1">
          <span className="rounded-[3px] px-1.5 py-0.5 text-center font-mono text-[8px] font-black" style={{ background: palette.accent, color: onAccent }}>180</span>
          <span className="flex gap-[2px]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[5px] flex-1 rounded-[1px]" style={{ background: i < 2 ? palette.primary : palette.deep }} />
            ))}
          </span>
        </span>
      </span>
      <span className="px-1.5 pb-1.5">
        <span className="block rounded-[3px] py-[3px] text-center font-mono text-[7px] font-black uppercase tracking-wider" style={{ background: palette.accent, color: onAccent }}>Throw</span>
      </span>
    </span>
  )
}
