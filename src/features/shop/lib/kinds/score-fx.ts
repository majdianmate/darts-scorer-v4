import { defineKind, type ItemRow } from './define-kind'
import type { Rarity } from '../types'

/**
 * A nagy pontszám-kijelzés megjelenési módja (a dobás értéke teljes képernyőn, minden nézőnél). A CSS és a részecskék:
 * components/score-display/ (új változat = egy `case` a CSS-ben + egy sor a `lib/score-display.ts` VARIANT_CFG-ben + egy név ide).
 * A `confetti` az alapértelmezett (ha nincs felvett tétel), ahhoz nincs tétel.
 */
export const SCORE_VARIANTS = ['confetti', 'pulse', 'chalk', 'pixel', 'neon', 'slam', 'flip', 'ember', 'glitch', 'frost', 'solar', 'lightning', 'crimson'] as const
export type ScoreVariant = (typeof SCORE_VARIANTS)[number]

type Row = [id: string, name: string, price: number, color: string, accent: string, description: string]

/** Egy család: ugyanaz a változat és ritkaság. Egy sor = egy kijelzés (art.color a szám színe, art.accent a kiegészítő). */
const display = (rarity: Rarity, variant: ScoreVariant, rows: Row[]): ItemRow[] =>
  rows.map(([id, name, price, color, accent, description]) => ({ id, name, rarity, price, description, art: { color, accent, variant } }))

export const scoreFx = defineKind({
  type: 'scoreFx',
  label: 'Score displays',
  singular: 'Score display',
  check: (r) => (SCORE_VARIANTS.includes(r.art.variant as ScoreVariant) && r.art.variant !== 'confetti' && r.art.accent ? undefined : 'a kijelzésnek kell ismert art.variant (nem confetti) és art.accent'),
  items: [
    ...display('COMMON', 'pulse', [['pulse', 'Pulse', 140, '#2DD4BF', '#99F6E4', 'The score beats like a heart, with rings rippling out.']]),
    ...display('COMMON', 'chalk', [['chalkboard', 'Chalkboard', 130, '#F8FAFC', '#CBD5E1', 'Chalked on the board, with a little dust falling.']]),
    ...display('COMMON', 'pixel', [['pixel-pop', 'Pixel Pop', 160, '#84CC16', '#FDE047', 'Chunky arcade digits that pop in steps.']]),
    ...display('RARE', 'neon', [['neon-sign', 'Neon Sign', 450, '#22D3EE', '#F472B6', 'A flickering neon sign above the oche.']]),
    ...display('RARE', 'slam', [['slam-dunk', 'Slam Dunk', 420, '#F97316', '#FDBA74', 'The score slams in from the side with speed lines.']]),
    ...display('RARE', 'flip', [['flip-board', 'Flip Board', 480, '#FACC15', '#FEF08A', 'A split-flap board flips to your score.']]),
    ...display('EPIC', 'ember', [['ember', 'Ember', 900, '#F97316', '#FACC15', 'A burning score with embers drifting up.']]),
    ...display('EPIC', 'glitch', [['glitch-score', 'Glitch Score', 1100, '#2DD4BF', '#F43F5E', 'The score tears and splits like a broken screen.']]),
    ...display('EPIC', 'frost', [['frostbite', 'Frostbite', 1000, '#7DD3FC', '#E0F2FE', 'An icy score with snow falling over the board.']]),
    ...display('LEGENDARY', 'solar', [['solar-flare', 'Solar Flare', 2600, '#F59E0B', '#FDE68A', 'A golden sun bursts behind your score, sparks flying.']]),
    ...display('LEGENDARY', 'lightning', [['thunder-strike', 'Thunder Strike', 2800, '#FDE047', '#6366F1', 'Lightning flashes and the score strikes down.']]),
    ...display('MYTHIC', 'crimson', [['crimson-surge', 'Crimson Surge', 6000, '#E11D48', '#FB7185', 'The score crashes in with a red flash, beats like a heart and bleeds embers.']]).map((r) => ({ ...r, passOnly: true })),
  ],
})