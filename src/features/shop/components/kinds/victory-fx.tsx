import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Play } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { useDisplayName } from '../../hooks/use-display-name'
import { isVictoryFx } from '../../lib/victory-fx'
import type { ShopItem } from '../../lib/types'
import { VictoryOverlay } from '../victory/victory-overlay'
import { CARD_BUTTON, defineUi, WIDE_BUTTON } from './define-ui'

/** Kártyán: egy kattintásra lejátssza az animációt (mint a meccs végén). */
function FxAction({ item }: { item: ShopItem }) {
  const [on, setOn] = useState(false)
  const name = useDisplayName()
  if (!isVictoryFx(item.id)) return null
  return (
    <>
      <button type="button" onClick={() => setOn(true)} className={CARD_BUTTON}>
        <Play className="size-3" strokeWidth={3} fill="currentColor" /> Preview
      </button>
      {on && createPortal(<VictoryOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color={item.art.color} skippable onDone={() => setOn(false)} />, document.body)}
    </>
  )
}

/** Az item oldalon: "Play preview" gomb az előnézet alatt. */
function FxDetail({ item, name }: { item: ShopItem; name: string }) {
  const [on, setOn] = useState(false)
  if (!isVictoryFx(item.id)) return null
  return (
    <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
      <button type="button" onClick={() => setOn(true)} className={WIDE_BUTTON}>Play preview</button>
      {on && createPortal(<VictoryOverlay fxId={item.id} title={name} subtitle="Preview: click anywhere to skip" color="#2C7BFF" skippable onDone={() => setOn(false)} />, document.body)}
    </div>
  )
}

export const victoryFxUi = defineUi({
  Preview: ({ item }) => (
    <span className="cl-display border-[3px] border-[#0B1220] px-4 py-2 text-3xl shadow-[3px_3px_0_#0B1220]" style={{ background: item.art.color, color: onColor(item.art.color) }}>
      {item.art.label ?? 'WINNER'}
    </span>
  ),
  thumbWidth: 150,
  Action: FxAction,
  Detail: FxDetail,
})
