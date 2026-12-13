import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Play } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { useDisplayName } from '../../hooks/use-display-name'
import { isEntrance } from '../../lib/entrance'
import type { ShopItem } from '../../lib/types'
import { EntranceOverlay } from '../entrance/entrance-overlay'
import { CARD_BUTTON, defineUi, WIDE_BUTTON } from './define-ui'

/** Kártyán: egy kattintásra lejátssza a belépőt (mint a meccs elején). */
function EntranceAction({ item }: { item: ShopItem }) {
  const [on, setOn] = useState(false)
  const name = useDisplayName()
  if (!isEntrance(item.id)) return null
  return (
    <>
      <button type="button" onClick={() => setOn(true)} className={CARD_BUTTON}>
        <Play className="size-3" strokeWidth={3} fill="currentColor" /> Preview
      </button>
      {on && createPortal(<EntranceOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color="#2C7BFF" onDone={() => setOn(false)} />, document.body)}
    </>
  )
}

/** Az item oldalon és a pass színpadán: "Play preview" gomb az előnézet alatt. */
function EntranceDetail({ item, name }: { item: ShopItem; name: string }) {
  const [on, setOn] = useState(false)
  if (!isEntrance(item.id)) return null
  return (
    <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
      <button type="button" onClick={() => setOn(true)} className={WIDE_BUTTON}>Play preview</button>
      {on && createPortal(<EntranceOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color="#2C7BFF" onDone={() => setOn(false)} />, document.body)}
    </div>
  )
}

export const entranceUi = defineUi({
  Preview: ({ item }) => (
    <span className="cl-display border-[3px] border-[#0B1220] px-4 py-2 text-3xl shadow-[3px_3px_0_#0B1220]" style={{ background: item.art.color, color: onColor(item.art.color) }}>
      {item.art.label ?? 'ENTERS'}
    </span>
  ),
  thumbWidth: 150,
  Action: EntranceAction,
  Detail: EntranceDetail,
})