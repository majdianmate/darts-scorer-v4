import { MiniThumb } from '#/features/shop/components/item-art'
import { RARITY_META } from '#/features/shop/lib/meta'
import type { ShopItem } from '#/features/shop/lib/types'
import { Modal } from './modal'

/** A választós jutalom (pl. Legendary a 30. szinten): három tétel közül egyet lehet átvenni. */
export function ChoiceDialog({ options, busy, onPick, onClose }: { options: ShopItem[]; busy: boolean; onPick: (itemId: string) => void; onClose: () => void }) {
  return (
    <Modal title="Pick your Legendary" onClose={onClose}>
      <p className="text-sm font-semibold text-muted-foreground">You can take one. The choice is final.</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((item) => (
          <li key={item.id}>
            <button type="button" disabled={busy} onClick={() => onPick(item.id)} className="mt-box-sm mt-press flex w-full flex-col items-center gap-2 bg-card p-3 text-center disabled:opacity-60">
              <MiniThumb item={item} size={72} />
              <span className="text-sm font-black uppercase leading-tight">{item.name}</span>
              <span className={`px-2 py-0.5 font-mono text-[9px] font-black uppercase ${RARITY_META[item.rarity].tag}`}>{RARITY_META[item.rarity].label}</span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  )
}