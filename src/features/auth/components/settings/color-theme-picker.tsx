import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useInventory } from '#/features/shop/hooks/use-inventory'
import { useEquip } from '#/features/shop/hooks/use-shop-actions'
import { getItem } from '#/features/shop/lib/catalog'
import { applyPalette, THEMES, type Palette } from '#/features/shop/lib/themes'

const DEFAULT_PALETTE: Palette = { primary: '#2DD4BF', deep: '#0D9488', accent: '#F59E0B' }

function Swatches({ p }: { p: Palette }) {
  return (
    <span className="flex h-9 border-b-[3px] border-[var(--st-ink)]">
      <span className="flex-1" style={{ background: p.primary }} />
      <span className="flex-1" style={{ background: p.deep }} />
      <span className="flex-1" style={{ background: p.accent }} />
    </span>
  )
}

/** A színtéma választó (az Appearance szekcióban): az alap színek vagy egy megvásárolt téma. A váltás azonnal látszik; hiba esetén visszaáll. */
export function ColourThemePicker() {
  const { data } = useInventory()
  const equip = useEquip()
  const themes = useMemo(
    () => (data?.owned ?? []).map((o) => getItem(o.itemId)).filter((i) => i?.type === 'theme' && THEMES[i.id]),
    [data],
  )

  if (!data) return null
  const saved = data.equipped.theme ?? null
  const current = equip.isPending && equip.variables?.slot === 'theme' ? equip.variables.itemId : saved

  const pick = (id: string | null) => {
    if (equip.isPending || id === current) return
    applyPalette(id)
    equip.mutate({ slot: 'theme', itemId: id }, { onError: () => applyPalette(saved) })
  }

  const tiles: { id: string | null; name: string; palette: Palette }[] = [
    { id: null, name: 'Default', palette: DEFAULT_PALETTE },
    ...themes.map((i) => ({ id: i!.id, name: i!.name, palette: THEMES[i!.id]! })),
  ]

  return (
    <div className="mt-6 border-t-[3px] border-dashed border-[var(--st-ink)] pt-5">
      <p className="st-display text-base">Colour theme</p>
      <p className="st-mono text-[11px] text-muted-foreground">
        Recolours the whole app. {themes.length === 0 && <>You do not own any themes yet. <Link to={'/shop' as never} className="font-bold underline">Visit the shop</Link></>}
      </p>
      <div role="radiogroup" aria-label="Colour theme" className="mt-4 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => {
          const on = current === t.id
          return (
            <button key={t.id ?? 'default'} type="button" role="radio" aria-checked={on} disabled={equip.isPending} onClick={() => pick(t.id)}
              className={cn('st-focus relative border-[3px] border-[var(--st-ink)] bg-card text-left transition-all duration-200', on ? 'shadow-[0_0_0_4px_var(--turquoise)] -translate-y-0.5' : 'hover:-translate-y-0.5 hover:shadow-[var(--st-hard-sm)]')}>
              {on && <span className="st-pop st-label absolute -right-2 -top-3 z-10 flex items-center gap-1 border-2 border-[var(--st-ink)] bg-primary px-1.5 py-0.5 text-[9px] text-primary-foreground"><Check className="size-3" strokeWidth={4} /> On</span>}
              <Swatches p={t.palette} />
              <span className="st-display block p-3 text-base">{t.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}