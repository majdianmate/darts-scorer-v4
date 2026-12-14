import { defineKind } from './define-kind'

/** Az avatar-keret megjelenési módja (a CSS-t lásd: components/kinds/frame.css; új változat = egy `case` ott + egy név ide). A keretek (`items/frame/`) ezek közül választanak: egy család = ugyanaz a változat, több szín. */
export const FRAME_VARIANTS = ['solid', 'double', 'dashed', 'checker', 'gradient', 'spin', 'glow', 'crown', 'neon', 'stripes', 'dots', 'pulse', 'rainbow', 'fire', 'shine', 'glitch', 'crimson', 'crystal'] as const
export type FrameVariant = (typeof FRAME_VARIANTS)[number]

/** Ezeknek a változatoknak kell kiegészítő szín (`art.accent`). */
const NEEDS_ACCENT: readonly FrameVariant[] = ['gradient', 'spin', 'double', 'checker', 'crown', 'crimson', 'crystal']

export const frame = defineKind({
  type: 'frame',
  label: 'Avatar frames',
  singular: 'Frame',
  check: (r) => {
    const v = r.art.variant as FrameVariant
    if (!FRAME_VARIANTS.includes(v)) return `ismeretlen keret-változat: ${String(v)}`
    if (NEEDS_ACCENT.includes(v) && !r.art.accent) return 'ennek a változatnak kell art.accent'
  },
})