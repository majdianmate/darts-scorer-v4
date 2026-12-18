import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Eye, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { SwapIn } from '#/components/fx/swap-in'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useDisplayName } from '../hooks/use-display-name'
import { useInventory } from '../hooks/use-inventory'
import { slotOf } from '../lib/catalog'
import type { ShopItem } from '../lib/types'
import { CARD_BUTTON } from './kinds/define-ui'
import { PlayerPreview } from './player-preview'

/** Felpróbálás: egy felugró ablak a saját nevemmel és avatarommal, a tétellel felvéve (nem vásárlás, nem mentés). Keretnél, címkénél, flightnál. */
export function TryOnButton({ item }: { item: ShopItem }) {
  const [open, setOpen] = useState(false)
  const { data } = useInventory()
  const { profile } = useCurrentUser()
  const name = useDisplayName()
  const reduce = useReduceMotion()
  const slot = slotOf(item.type)
  const equipped = slot ? { ...(data?.equipped ?? {}), [slot]: item.id } : (data?.equipped ?? {})
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={CARD_BUTTON}>
        <Eye className="size-3" strokeWidth={3} /> Preview
      </button>
      {open &&
        createPortal(
          <motion.div role="dialog" aria-label={`Preview ${item.name}`} className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onClick={() => setOpen(false)} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="relative" onClick={(e) => e.stopPropagation()} initial={reduce ? false : { scale: 0.8, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setOpen(false)}
                className="mt-box-sm mt-press absolute -right-3 -top-3 z-10 grid size-9 place-items-center bg-warning text-[#1F2937]"
              >
                <X className="size-5" strokeWidth={3} />
              </button>
              <div className="relative origin-center scale-125 px-6 py-4">
                <SwapIn id={item.id}>
                  <PlayerPreview name={name} image={profile?.image ?? null} equipped={equipped} />
                </SwapIn>
                {!reduce && <motion.div key={item.id} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white" initial={{ opacity: 0.7 }} animate={{ opacity: 0 }} transition={{ duration: 0.45 }} />}
              </div>
              <p className="mt-4 text-center font-mono text-xs font-black uppercase text-white/80">Preview: {item.name}</p>
            </motion.div>
          </motion.div>,
          document.body,
        )}
    </>
  )
}
