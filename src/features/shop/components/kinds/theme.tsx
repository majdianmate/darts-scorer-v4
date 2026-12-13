import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Eye } from 'lucide-react'
import { cn } from '#/lib/utils'
import { useInventory } from '../../hooks/use-inventory'
import { applyPalette, THEMES } from '../../lib/themes'
import type { ShopItem } from '../../lib/types'
import { CARD_BUTTON, WIDE_BUTTON, defineUi } from './define-ui'

/** Meddig tart a téma kipróbálása (másodperc). */
const THEME_TRY_SECONDS = 15

/** Egyszerre egy téma-kipróbálás futhat: az újonnan indított az előzőt leállítja (visszaállítja az eredeti témát). */
let stopActive: (() => void) | null = null

/**
 * Téma kipróbálása: az egész app átvált a témára 15 másodpercre (a böngészőben nem mentődik el), közben alul egy sáv mutatja a hátralévő időt
 * és egy "Stop" gombot; lejártkor, leállításkor és az oldalról való elnavigáláskor visszaáll a felvett téma (vagy az alap).
 */
function ThemeTryButton({ item, wide = false }: { item: ShopItem; wide?: boolean }) {
  const { data } = useInventory()
  const equippedTheme = useRef<string | null>(null)
  equippedTheme.current = data?.equipped.theme ?? null
  const [left, setLeft] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
    if (stopActive === stop) stopActive = null
    setLeft(0)
    applyPalette(equippedTheme.current)
  }

  const start = () => {
    stopActive?.()
    stopActive = stop
    applyPalette(item.id, false)
    setLeft(THEME_TRY_SECONDS)
    timer.current = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          queueMicrotask(stop)
          return 0
        }
        return s - 1
      })
    }, 1000)
  }

  // Elnavigáláskor / eltűnéskor visszaáll
  useEffect(
    () => () => {
      if (timer.current) {
        clearInterval(timer.current)
        timer.current = null
        if (stopActive) stopActive = null
        applyPalette(equippedTheme.current)
      }
    },
    [],
  )

  const active = left > 0
  return (
    <>
      <button type="button" onClick={active ? stop : start} className={wide ? `${WIDE_BUTTON} flex items-center justify-center gap-2` : CARD_BUTTON}>
        <Eye className={wide ? 'size-4' : 'size-3'} strokeWidth={3} /> {active ? 'Stop' : wide ? 'Preview theme (15 s)' : 'Preview'}
      </button>
      {active &&
        createPortal(
          <div className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
            <div className="mt-box flex items-center gap-4 bg-card px-5 py-3 text-foreground">
              <p className="text-sm font-black uppercase">
                Previewing {item.name} <span className="ml-2 font-mono tabular-nums text-muted-foreground">{left}s</span>
              </p>
              <button type="button" onClick={stop} className="mt-box-sm mt-press bg-warning px-3 py-1.5 text-xs font-black uppercase text-[#1F2937]">
                Stop
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

/** A téma színei egymás mellett: primary (art.color), deep, accent; teljes témánál (jet + smoke) mind az öt: jet, deep, primary, accent, smoke, alatta a mód. */
function ThemeSwatch({ item }: { item: ShopItem }) {
  const p = THEMES[item.id] ?? { primary: item.art.color, deep: item.art.color, accent: item.art.accent ?? item.art.color }
  const full = !!(p.jet && p.smoke)
  const colours = full ? [p.jet!, p.deep, p.primary, p.accent, p.smoke!] : [p.primary, p.deep, p.accent]
  return (
    <span className="flex flex-col items-center gap-1.5">
      <span className="flex overflow-hidden rounded-md border-[3px] border-[#0B1220] shadow-[3px_3px_0_#0B1220]" aria-hidden>
        {colours.map((c, i) => (
          <span key={i} className={cn('h-14 border-[#0B1220] [&:not(:first-child)]:border-l-[3px]', full ? 'w-9' : 'w-11')} style={{ background: c }} />
        ))}
      </span>
      {full && <span className="font-mono text-[10px] font-black uppercase text-muted-foreground">{item.art.mode === 'light' ? 'Light-mode theme' : 'Dark-mode theme'}</span>}
    </span>
  )
}

export const themeUi = defineUi({
  Preview: ({ item }) => <ThemeSwatch item={item} />,
  thumbWidth: 160,
  Action: ThemeTryButton,
  Detail: ({ item }) => (
    <div className="border-t-[3px] border-[var(--mt-ink)] p-3">
      <ThemeTryButton item={item} wide />
    </div>
  ),
})
