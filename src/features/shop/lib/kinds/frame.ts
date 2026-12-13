import { defineKind, type ItemRow } from './define-kind'
import type { Rarity } from '../types'

/** Az avatar-keret megjelenési módja (a CSS-t lásd: components/kinds/frame.css; új változat = egy `case` ott + egy név ide). */
export const FRAME_VARIANTS = ['solid', 'double', 'dashed', 'checker', 'gradient', 'spin', 'glow', 'crown', 'neon', 'stripes', 'dots', 'pulse', 'rainbow', 'fire', 'shine', 'glitch', 'crimson'] as const
export type FrameVariant = (typeof FRAME_VARIANTS)[number]

/** Ezeknek a változatoknak kell kiegészítő szín (`art.accent`). */
const NEEDS_ACCENT: readonly FrameVariant[] = ['gradient', 'spin', 'double', 'checker', 'crown', 'crimson']

type FrameRow = [id: string, name: string, price: number, color: string, accent?: string]

/** Egy család: ugyanaz a változat és ritkaság, több színnel. Egy sor = egy keret. */
const family = (rarity: Rarity, variant: FrameVariant, rows: FrameRow[]): ItemRow[] =>
  rows.map(([id, name, price, color, accent]) => ({ id, name, rarity, price, art: { color, accent, variant } }))

export const frame = defineKind({
  type: 'frame',
  label: 'Avatar frames',
  singular: 'Frame',
  check: (r) => {
    const v = r.art.variant as FrameVariant
    if (!FRAME_VARIANTS.includes(v)) return `ismeretlen keret-változat: ${String(v)}`
    if (NEEDS_ACCENT.includes(v) && !r.art.accent) return 'ennek a változatnak kell art.accent'
  },
  items: [
    // ── Egyedi sorok ──
    // Avatar keretek: 6 stílus × 4 színváltozat (variant: lásd FRAME_VARIANTS; az Epic és a Legendary animált)
    // Steel Rim család (sima keret)
    { id: 'steel-rim', name: 'Steel Rim', rarity: 'COMMON', price: 120, art: { color: '#9CA3AF', variant: 'solid' } },
    { id: 'gunmetal-rim', name: 'Gunmetal Rim', rarity: 'COMMON', price: 120, art: { color: '#475569', variant: 'solid' } },
    { id: 'chrome-rim', name: 'Chrome Rim', rarity: 'COMMON', price: 140, art: { color: '#E5E7EB', variant: 'solid' } },
    { id: 'midnight-rim', name: 'Midnight Rim', rarity: 'COMMON', price: 140, art: { color: '#1E40AF', variant: 'solid' } },
    // Teal Band család (dupla keret)
    { id: 'teal-band', name: 'Teal Band', rarity: 'COMMON', price: 160, art: { color: '#2DD4BF', accent: '#0F766E', variant: 'double' } },
    { id: 'ocean-band', name: 'Ocean Band', rarity: 'COMMON', price: 160, art: { color: '#38BDF8', accent: '#075985', variant: 'double' } },
    { id: 'lime-band', name: 'Lime Band', rarity: 'COMMON', price: 170, art: { color: '#A3E635', accent: '#3F6212', variant: 'double' } },
    { id: 'rose-band', name: 'Rose Band', rarity: 'COMMON', price: 170, art: { color: '#FB7185', accent: '#9F1239', variant: 'double' } },
    // Pub Brass család (fémes dupla keret)
    { id: 'pub-brass', name: 'Pub Brass', rarity: 'RARE', price: 480, art: { color: '#B45309', accent: '#FCD34D', variant: 'double' } },
    { id: 'pub-copper', name: 'Pub Copper', rarity: 'RARE', price: 480, art: { color: '#C2410C', accent: '#FDBA74', variant: 'double' } },
    { id: 'pub-pewter', name: 'Pub Pewter', rarity: 'RARE', price: 450, art: { color: '#64748B', accent: '#E2E8F0', variant: 'double' } },
    { id: 'pub-emerald', name: 'Pub Emerald', rarity: 'RARE', price: 520, art: { color: '#047857', accent: '#6EE7B7', variant: 'double' } },
    // Hot Checkout család (izzó, pulzáló)
    { id: 'hot-checkout', name: 'Hot Checkout', rarity: 'EPIC', price: 1100, art: { color: '#F97316', accent: '#EF4444', variant: 'glow' } },
    { id: 'cold-checkout', name: 'Cold Checkout', rarity: 'EPIC', price: 1100, art: { color: '#38BDF8', accent: '#6366F1', variant: 'glow' } },
    { id: 'toxic-checkout', name: 'Toxic Checkout', rarity: 'EPIC', price: 1150, art: { color: '#84CC16', accent: '#22C55E', variant: 'glow' } },
    { id: 'pink-checkout', name: 'Pink Checkout', rarity: 'EPIC', price: 1150, art: { color: '#EC4899', accent: '#F43F5E', variant: 'glow' } },
    // Ultraviolet család (forgó színátmenet)
    { id: 'ultraviolet', name: 'Ultraviolet', rarity: 'EPIC', price: 1200, art: { color: '#8B5CF6', accent: '#F472B6', variant: 'spin' } },
    { id: 'infrared', name: 'Infrared', rarity: 'EPIC', price: 1200, art: { color: '#EF4444', accent: '#F59E0B', variant: 'spin' } },
    { id: 'aurora', name: 'Aurora', rarity: 'EPIC', price: 1300, art: { color: '#2DD4BF', accent: '#8B5CF6', variant: 'spin' } },
    { id: 'lagoon', name: 'Lagoon', rarity: 'EPIC', price: 1300, art: { color: '#38BDF8', accent: '#22C55E', variant: 'spin' } },
    // Bullseye Crown család (korona, arany ragyogás)
    { id: 'bullseye-crown', name: 'Bullseye Crown', rarity: 'LEGENDARY', price: 3200, art: { color: '#F59E0B', accent: '#FDE68A', variant: 'crown' } },
    { id: 'platinum-crown', name: 'Platinum Crown', rarity: 'LEGENDARY', price: 3200, art: { color: '#CBD5E1', accent: '#F8FAFC', variant: 'crown' } },
    { id: 'ruby-crown', name: 'Ruby Crown', rarity: 'LEGENDARY', price: 3400, art: { color: '#DC2626', accent: '#FCA5A5', variant: 'crown' } },
    { id: 'emerald-crown', name: 'Emerald Crown', rarity: 'LEGENDARY', price: 3400, art: { color: '#059669', accent: '#6EE7B7', variant: 'crown' } },

    // ── Mythic (csak passból) ──
    { id: 'blood-moon', name: 'Blood Moon', rarity: 'MYTHIC', price: 6000, passOnly: true, description: 'A dark ring with crimson light circling it and a heartbeat glow.', art: { color: '#E11D48', accent: '#FDA4B4', variant: 'crimson' } },

    // ── Családok (frames: család × színváltozat) ──
    // Stitch: szaggatott varrás-keret
    ...family('COMMON', 'dashed', [
      ['stitch-denim', 'Stitch Denim', 130, '#3B82F6'],
      ['stitch-khaki', 'Stitch Khaki', 130, '#A8A29E'],
      ['stitch-sunset', 'Stitch Sunset', 140, '#FB923C'],
      ['stitch-mint', 'Stitch Mint', 140, '#6EE7B7'],
    ]),
    // Pub Floor: kockás padló
    ...family('RARE', 'checker', [
      ['floor-classic', 'Pub Floor Classic', 400, '#111827', '#F9FAFB'],
      ['floor-red', 'Pub Floor Red', 420, '#DC2626', '#FEE2E2'],
      ['floor-green', 'Pub Floor Green', 420, '#15803D', '#DCFCE7'],
      ['floor-blue', 'Pub Floor Blue', 420, '#1D4ED8', '#DBEAFE'],
    ]),
    // Wedge: dartstábla-szeletek
    ...family('RARE', 'gradient', [
      ['wedge-tournament', 'Tournament Board', 480, '#16A34A', '#DC2626'],
      ['wedge-night', 'Night Board', 480, '#0F172A', '#2DD4BF'],
      ['wedge-sunset', 'Sunset Board', 520, '#F97316', '#7C3AED'],
      ['wedge-mono', 'Mono Board', 450, '#E5E7EB', '#111827'],
    ]),
    // Hazard: figyelmeztető csíkok
    ...family('RARE', 'stripes', [
      ['hazard-yellow', 'Hazard Yellow', 350, '#FACC15', '#111827'],
      ['hazard-barrier', 'Barrier Red', 350, '#EF4444', '#F8FAFC'],
      ['hazard-racer', 'Racer Green', 380, '#22C55E', '#111827'],
      ['hazard-cobalt', 'Cobalt Stripe', 380, '#3B82F6', '#E5E7EB'],
    ]),
    // Studded: szegecses keret
    ...family('RARE', 'dots', [
      ['studs-brass', 'Brass Studs', 380, '#B45309', '#FDE68A'],
      ['studs-silver', 'Silver Studs', 380, '#64748B', '#F1F5F9'],
      ['studs-candy', 'Candy Dots', 400, '#EC4899', '#FBCFE8'],
      ['studs-ocean', 'Ocean Dots', 400, '#0EA5E9', '#BAE6FD'],
    ]),
    // Neon: vékony, izzó cső
    ...family('RARE', 'neon', [
      ['neon-pink', 'Neon Pink', 600, '#F472B6'],
      ['neon-cyan', 'Neon Cyan', 600, '#22D3EE'],
      ['neon-lime', 'Neon Lime', 580, '#A3E635'],
      ['neon-orange', 'Neon Orange', 580, '#FB923C'],
    ]),
    // Heartbeat: kifelé lüktető gyűrű
    ...family('EPIC', 'pulse', [
      ['heartbeat-red', 'Heartbeat Red', 1050, '#EF4444'],
      ['heartbeat-teal', 'Heartbeat Teal', 1050, '#14B8A6'],
      ['heartbeat-gold', 'Heartbeat Gold', 1100, '#F59E0B'],
      ['heartbeat-violet', 'Heartbeat Violet', 1100, '#8B5CF6'],
    ]),
    // Glint: átvonuló fénycsík
    ...family('EPIC', 'shine', [
      ['glint-silver', 'Silver Glint', 1250, '#94A3B8', '#F8FAFC'],
      ['glint-gold', 'Gold Glint', 1300, '#D97706', '#FDE68A'],
      ['glint-rose', 'Rose Glint', 1300, '#E11D48', '#FDA4AF'],
      ['glint-obsidian', 'Obsidian Glint', 1250, '#1F2937', '#9CA3AF'],
    ]),
    // Glitch: elcsúszó, villódzó keret
    ...family('EPIC', 'glitch', [
      ['glitch-teal', 'Glitch Teal', 1150, '#2DD4BF', '#F43F5E'],
      ['glitch-violet', 'Glitch Violet', 1150, '#8B5CF6', '#22D3EE'],
      ['glitch-lime', 'Glitch Lime', 1200, '#84CC16', '#EC4899'],
      ['glitch-amber', 'Glitch Amber', 1200, '#F59E0B', '#3B82F6'],
    ]),
    // Flame: lángoló keret
    ...family('EPIC', 'fire', [
      ['flame-inferno', 'Inferno', 1400, '#EF4444', '#FACC15'],
      ['flame-blue', 'Blue Flame', 1400, '#3B82F6', '#67E8F9'],
      ['flame-magma', 'Magma', 1450, '#B91C1C', '#F97316'],
      ['flame-toxic', 'Toxic Flame', 1450, '#16A34A', '#BEF264'],
    ]),
    // Prism: a teljes szivárvány
    ...family('LEGENDARY', 'rainbow', [['prism', 'Prism', 3300, '#F43F5E']]),
  ],
})