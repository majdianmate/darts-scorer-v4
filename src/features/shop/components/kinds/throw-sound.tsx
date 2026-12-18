import { Play, Volume2 } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { playSound } from '../../lib/sound'
import type { ShopItem } from '../../lib/types'
import { CARD_BUTTON, defineUi, WIDE_BUTTON } from './define-ui'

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
          <span key={i} className="shop-bar w-[5px] border-[1.5px] border-[#0B1220]" style={{ height: b, background: item.art.color, animationDelay: `${i * 70}ms` }} />
        ))}
      </span>
    </span>
  )
}

/** A "Listen" gomb: egy kattintásra lejátssza a hangot (a némítástól függetlenül, mert a felhasználó kérte). */
function ListenAction({ item }: { item: ShopItem }) {
  if (!item.art.audio) return null
  return (
    <button type="button" onClick={() => playSound(item.art.audio as string, { force: true })} className={CARD_BUTTON}>
      <Play className="size-3" strokeWidth={3} fill="currentColor" /> Listen
    </button>
  )
}

function ListenDetail({ item }: { item: ShopItem }) {
  if (!item.art.audio) return null
  return (
    <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
      <button type="button" onClick={() => playSound(item.art.audio as string, { force: true })} className={WIDE_BUTTON}>Listen</button>
    </div>
  )
}

export const throwSoundUi = defineUi({
  Preview: ({ item }) => <SoundWave item={item} />,
  thumbWidth: 150,
  Action: ListenAction,
  Detail: ListenDetail,
})
