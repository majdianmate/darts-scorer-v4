import { Shield, Volume2 } from 'lucide-react'
import { onColor, initials } from '#/features/clubs/lib/colors'
import { THEMES } from '../lib/themes'
import { useDisplayName } from '../hooks/use-display-name'
import { AvatarFrame } from './avatar-frame'
import { UserTag } from './user-tag'
import type { ShopItem } from '../lib/types'

/** Dart a flighttal: a végleges modell az `art.src`-ben jön, addig ez a rajz. */
function Dart({ color, accent }: { color: string; accent?: string }) {
  return (
    <svg viewBox="0 0 120 40" className="h-10 w-28" aria-hidden>
      <line x1="2" y1="20" x2="62" y2="20" stroke="#0B1220" strokeWidth="3" />
      <rect x="28" y="15" width="24" height="10" rx="2" fill="#9CA3AF" stroke="#0B1220" strokeWidth="2.5" />
      <path d="M62 20 L108 4 L96 20 L108 36 Z" fill={color} stroke="#0B1220" strokeWidth="2.5" strokeLinejoin="round" />
      {accent && <path d="M62 20 L96 8 L90 20 L96 32 Z" fill={accent} />}
    </svg>
  )
}

/** A hang "hullámformája": a tétel azonosítójából számolt oszlopok (minden hangnak más az ábrája), mellette hangszóró-ikon. */
function SoundWave({ item }: { item: ShopItem }) {
  let h = 0
  for (const ch of item.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const bars = Array.from({ length: 11 }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0
    const env = Math.sin(((i + 0.5) / 11) * Math.PI) // a közepén magasabb
    return 8 + Math.round((0.35 + 0.65 * (((h >>> 8) % 100) / 100)) * env * 40)
  })
  return (
    <span className="flex items-center gap-3">
      <span className="grid size-12 place-items-center rounded-full border-[3px] border-[#0B1220]" style={{ background: item.art.color, color: onColor(item.art.color) }}>
        <Volume2 className="size-6" strokeWidth={3} />
      </span>
      <span className="flex h-12 items-center gap-[3px]" aria-hidden>
        {bars.map((b, i) => (
          <span key={i} className="w-[5px] border-[1.5px] border-[#0B1220]" style={{ height: b, background: item.art.color }} />
        ))}
      </span>
    </span>
  )
}

/** Avatar monogrammal a kerettel (előnézetekhez). */
export function FrameBox({ item, name = 'AN', size = 64 }: { item?: ShopItem; name?: string; size?: number }) {
  return (
    <AvatarFrame frame={item} size={size}>
      <span className="font-black text-white/25" style={{ fontSize: size * 0.32 }}>{initials(name)}</span>
    </AvatarFrame>
  )
}

/** A név alatti címke (előnézetekhez); a megjelenítést a `UserTag` adja. */
export function TagPill({ item, className }: { item: ShopItem; className?: string }) {
  return <UserTag item={item} className={className} />
}

/** A tétel előnézete a kártyákon, típus szerint. Ha az `art.src` megvan, a kép kerül ide. */
export function ItemPreview({ item, name }: { item: ShopItem; name?: string }) {
  const own = useDisplayName()
  const shown = name ?? own
  if (item.art.src) return <img src={item.art.src} alt={item.name} className="h-20 object-contain" />
  switch (item.type) {
    case 'frame':
      return <FrameBox item={item} name={shown} size={72} />
    case 'tag':
      return (
        <div className="flex flex-col items-center gap-1.5">
          <span className="cl-display max-w-[11rem] truncate text-sm uppercase">{shown}</span>
          <TagPill item={item} />
        </div>
      )
    case 'flight':
      return <Dart color={item.art.color} accent={item.art.accent} />
    case 'scoreFx':
      return <span className="cl-display text-6xl tabular-nums" style={{ color: item.art.color, lineHeight: 1 }}>180</span>
    case 'victoryFx':
      return (
        <span className="cl-display border-[3px] border-[#0B1220] px-4 py-2 text-3xl shadow-[3px_3px_0_#0B1220]" style={{ background: item.art.color, color: onColor(item.art.color) }}>
          {item.art.label ?? 'WINNER'}
        </span>
      )
    case 'throwSound':
      return <SoundWave item={item} />
    case 'theme':
      return (
        <span className="flex h-12 w-32 overflow-hidden rounded-md border-[3px] border-[#0B1220]">
          <span className="flex-1" style={{ background: THEMES[item.id]?.primary ?? item.art.color }} />
          <span className="flex-1" style={{ background: THEMES[item.id]?.deep ?? item.art.color }} />
          <span className="flex-1" style={{ background: THEMES[item.id]?.accent ?? item.art.accent ?? item.art.color }} />
        </span>
      )
    case 'shield':
      return (
        <span className="grid size-16 place-items-center rounded-full border-[3px] border-[#0B1220]" style={{ background: item.art.color }}>
          <Shield className="size-8 text-white" strokeWidth={2.5} />
        </span>
      )
  }
}

/** Az előnézet természetes szélessége típusonként (px): ehhez méretezzük a miniatűrt, hogy beleférjen a négyzetbe. */
const THUMB_WIDTH: Partial<Record<ShopItem['type'], number>> = { frame: 72, tag: 170, flight: 112, scoreFx: 110, victoryFx: 150, throwSound: 150, theme: 128, shield: 64 }

/** Kis négyzetes miniatűr (bundle-ök, "recently bought", equipped lista): az előnézet kicsinyítve, sötét háttéren. */
export function MiniThumb({ item, size = 44, owned = false }: { item?: ShopItem; size?: number; owned?: boolean }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-md border-[3px] border-[#0B1220] bg-[#1A2333]" style={{ width: size, height: size }}>
      {item ? <span className="absolute left-1/2 top-1/2 w-max" style={{ transform: `translate(-50%, -50%) scale(${((size * 0.85) / (THUMB_WIDTH[item.type] ?? 100)).toFixed(3)})` }}><ItemPreview item={item} /></span> : <span className="mt-hatch size-full opacity-60" />}
      {owned && <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-emerald-400 text-[10px] font-black leading-none text-[#0B1220]">✓</span>}
    </span>
  )
}
