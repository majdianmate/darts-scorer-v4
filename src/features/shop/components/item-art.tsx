import { useDisplayName } from '../hooks/use-display-name'
import type { ShopItem } from '../lib/types'
import { KIND_UI } from './kinds'

/** A tétel előnézete a kártyákon: a típus saját `Preview`-ja (components/kinds/<típus>.tsx). Ha az `art.src` megvan, a kép kerül ide. */
export function ItemPreview({ item, name }: { item: ShopItem; name?: string }) {
  const own = useDisplayName()
  if (item.art.src) return <img src={item.art.src} alt={item.name} className="h-20 object-contain" />
  const { Preview } = KIND_UI[item.type]
  return <Preview item={item} name={name ?? own} />
}

/** Kis négyzetes miniatűr (bundle-ök, "recently bought", equipped lista): az előnézet kicsinyítve, sötét háttéren. */
export function MiniThumb({ item, size = 44, owned = false }: { item?: ShopItem; size?: number; owned?: boolean }) {
  const width = item ? KIND_UI[item.type].thumbWidth : 100
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-md border-[3px] border-[#0B1220] bg-[#1A2333]" style={{ width: size, height: size }}>
      {item ? <span className="absolute left-1/2 top-1/2 w-max" style={{ transform: `translate(-50%, -50%) scale(${((size * 0.85) / width).toFixed(3)})` }}><ItemPreview item={item} /></span> : <span className="mt-hatch size-full opacity-60" />}
      {owned && <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-emerald-400 text-[10px] font-black leading-none text-[#0B1220]">✓</span>}
    </span>
  )
}
