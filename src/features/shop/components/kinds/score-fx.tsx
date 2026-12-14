import { useState, type CSSProperties } from 'react'
import { Play } from 'lucide-react'
import type { ScoreFxSpec } from '../../lib/item-fx'
import type { ShopItem } from '../../lib/types'
import { ScoreDisplayOverlay } from '../score-display/score-display-overlay'
import '../score-display/score-display.css'
import { CARD_BUTTON, defineUi, WIDE_BUTTON } from './define-ui'

/** Egy kis minta pontszám a tétel színeivel (a nagy kijelzés ugyanezt a CSS-t használja: a közöset és a tétel sajátját). */
function ScoreSample({ item }: { item: ShopItem }) {
  return (
    <span className="relative grid place-items-center rounded-md bg-[#0B1220] px-4 py-2" style={{ '--c': item.art.color, '--a': item.art.accent ?? item.art.color } as CSSProperties}>
      <style>{(item.fx as ScoreFxSpec | undefined)?.css}</style>
      <span className="sd-num sd-static text-6xl" data-v={item.art.variant}>180</span>
    </span>
  )
}

/** Lejátssza a kijelzést egy mintapontszámmal (140), ahogy a meccsen látszana. */
function usePlay(item: ShopItem) {
  const [on, setOn] = useState<number | null>(null)
  return {
    start: () => setOn(Date.now()),
    overlay: on !== null ? <ScoreDisplayOverlay key={on} score={140} itemId={item.id} onDone={() => setOn(null)} /> : null,
  }
}

function PlayAction({ item }: { item: ShopItem }) {
  const { start, overlay } = usePlay(item)
  return (
    <>
      <button type="button" onClick={start} className={CARD_BUTTON}>
        <Play className="size-3" strokeWidth={3} fill="currentColor" /> Preview
      </button>
      {overlay}
    </>
  )
}

function PlayDetail({ item }: { item: ShopItem }) {
  const { start, overlay } = usePlay(item)
  return (
    <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
      <button type="button" onClick={start} className={WIDE_BUTTON}>Play preview</button>
      {overlay}
    </div>
  )
}

export const scoreFxUi = defineUi({
  Preview: ({ item }) => <ScoreSample item={item} />,
  thumbWidth: 110,
  Action: PlayAction,
  Detail: PlayDetail,
})
