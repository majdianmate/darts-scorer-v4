import { defineKind } from './define-kind'

const HEX = /^#[0-9A-F]{6}$/i

/**
 * Színtéma: az app három márkaszínét cseréli (art.color = primary, art.deep = mély árnyalat, art.accent = elütő akcent).
 * TELJES téma: az art.jet és art.smoke is meg van adva (a hátterek és a szövegek): dark módban a háttér a jet, light módban a smoke.
 * Ezek a "Dark-mode" / "Light-mode" témák (art.mode: ott látszanak a legjobban). Új téma = egy sor ide, a paletta ebből készül (lásd lib/themes.ts).
 */
export const theme = defineKind({
  type: 'theme',
  label: 'Themes',
  singular: 'Theme',
  check: (r) => {
    if (![r.art.color, r.art.deep, r.art.accent].every((c) => c && HEX.test(c))) return 'a témának kell art.color, art.deep és art.accent (#RRGGBB)'
    const full = [r.art.jet, r.art.smoke, r.art.mode]
    if (full.some(Boolean) && !(HEX.test(r.art.jet ?? '') && HEX.test(r.art.smoke ?? '') && r.art.mode)) return 'a teljes témának kell art.jet, art.smoke (#RRGGBB) és art.mode (light / dark)'
  },
  items: [
    { id: 'garden-party', name: 'Garden Party', rarity: 'RARE', price: 450, description: 'Mint green with a pumpkin spice accent.', art: { color: '#10B981', deep: '#059669', accent: '#F97316' } },
    { id: 'blueberry-punch', name: 'Blueberry Punch', rarity: 'EPIC', price: 1000, description: 'Crayola blue with a dragonfruit accent.', art: { color: '#2C7BFF', deep: '#1E40AF', accent: '#EC4899' } },
    { id: 'red-velvet', name: 'Red Velvet', rarity: 'EPIC', price: 1000, description: 'Bubblegum and amaranth with a turquoise accent.', art: { color: '#FB7185', deep: '#E11D48', accent: '#06B6D4' } },
    // A primary (art.color) és a deep egy színcsalád két árnyalata, az accent szándékosan elüt
    { id: 'sunset-strip', name: 'Sunset Strip', rarity: 'RARE', price: 450, description: 'Tangerine and burnt orange with an indigo accent.', art: { color: '#F97316', deep: '#C2410C', accent: '#6366F1' } },
    { id: 'lime-soda', name: 'Lime Soda', rarity: 'RARE', price: 450, description: 'Fizzy lime greens with a hot pink accent.', art: { color: '#84CC16', deep: '#4D7C0F', accent: '#EC4899' } },
    { id: 'cherry-cola', name: 'Cherry Cola', rarity: 'RARE', price: 480, description: 'Cherry red and dark maroon with a sky blue accent.', art: { color: '#EF4444', deep: '#991B1B', accent: '#38BDF8' } },
    { id: 'arctic', name: 'Arctic', rarity: 'RARE', price: 480, description: 'Icy blues with a coral accent.', art: { color: '#7DD3FC', deep: '#0369A1', accent: '#FB7185' } },
    { id: 'slate-steel', name: 'Slate Steel', rarity: 'RARE', price: 450, description: 'Cool greys with a raspberry accent.', art: { color: '#94A3B8', deep: '#475569', accent: '#F43F5E' } },
    { id: 'mocha', name: 'Mocha', rarity: 'RARE', price: 480, description: 'Latte and espresso browns with a turquoise accent.', art: { color: '#D6A77A', deep: '#92400E', accent: '#2DD4BF' } },
    { id: 'lavender-haze', name: 'Lavender Haze', rarity: 'EPIC', price: 1000, description: 'Soft lavender and deep violet with a lemon accent.', art: { color: '#A78BFA', deep: '#6D28D9', accent: '#FACC15' } },
    { id: 'midnight-gold', name: 'Midnight Gold', rarity: 'EPIC', price: 1100, description: 'Gold and bronze with an electric blue accent.', art: { color: '#FBBF24', deep: '#B45309', accent: '#3B82F6' } },
    { id: 'bubblegum', name: 'Bubblegum', rarity: 'EPIC', price: 1000, description: 'Pink and raspberry with a lime accent.', art: { color: '#F472B6', deep: '#BE185D', accent: '#A3E635' } },
    { id: 'grape-soda', name: 'Grape Soda', rarity: 'EPIC', price: 1050, description: 'Rich purples with a lemon-yellow accent.', art: { color: '#9333EA', deep: '#6B21A8', accent: '#FDE047' } },
    { id: 'electric-indigo', name: 'Electric Indigo', rarity: 'EPIC', price: 1100, description: 'Indigo and deep navy with a mint accent.', art: { color: '#6366F1', deep: '#3730A3', accent: '#34D399' } },
    // ── Teljes témák: a jet és a smoke is cserélődik (hátterek, szövegek). Dark-mode téma: a jet a bátor szín; light-mode téma: a smoke. ──
    { id: 'deep-space', name: 'Deep Space', rarity: 'EPIC', price: 3600, description: 'A dark-mode theme: deep navy backgrounds, sky blue buttons and a pink accent.', art: { color: '#60A5FA', deep: '#1D4ED8', accent: '#F472B6', jet: '#0B1B3A', smoke: '#E8EEF9', mode: 'dark' } },
    { id: 'mint-cloud', name: 'Mint Cloud', rarity: 'EPIC', price: 3500, description: 'A light-mode theme: soft mint backgrounds, emerald buttons and a coral accent.', art: { color: '#10B981', deep: '#047857', accent: '#FB7185', jet: '#0F3B2E', smoke: '#D9F7EA', mode: 'light' } },
    { id: 'buttercream', name: 'Buttercream', rarity: 'LEGENDARY', price: 5000, description: 'A light-mode theme: warm cream backgrounds, amber buttons and a sky blue accent.', art: { color: '#D97706', deep: '#92400E', accent: '#38BDF8', jet: '#3B2A12', smoke: '#FFF1BF', mode: 'light' } },
    { id: 'aubergine-night', name: 'Aubergine Night', rarity: 'LEGENDARY', price: 5200, description: 'A dark-mode theme: deep aubergine backgrounds, orchid buttons and a golden accent.', art: { color: '#E879F9', deep: '#A21CAF', accent: '#FACC15', jet: '#2A0F2E', smoke: '#F6EAF7', mode: 'dark' } },
    { id: 'lavender-paper', name: 'Lavender Paper', rarity: 'LEGENDARY', price: 5600, description: 'A light-mode theme: pale lavender backgrounds, violet buttons and an orange accent.', art: { color: '#8B5CF6', deep: '#5B21B6', accent: '#FB923C', jet: '#241A4A', smoke: '#E7DEFF', mode: 'light' } },
    { id: 'crimson-noir', name: 'Crimson Noir', rarity: 'LEGENDARY', price: 5800, description: 'A dark-mode theme: blood-dark backgrounds, crimson buttons and a lemon accent.', art: { color: '#F43F5E', deep: '#9F1239', accent: '#FDE047', jet: '#2B0A0F', smoke: '#FBEDEE', mode: 'dark' } },
    { id: 'forest-night', name: 'Forest Night', rarity: 'EPIC', price: 3800, description: 'A dark-mode theme: deep forest backgrounds, mint buttons and a tangerine accent.', art: { color: '#34D399', deep: '#047857', accent: '#FB923C', jet: '#0F2A1E', smoke: '#EAF5EE', mode: 'dark' } },
    { id: 'rose-quartz', name: 'Rose Quartz', rarity: 'EPIC', price: 3900, description: 'A light-mode theme: blush pink backgrounds, raspberry buttons and a turquoise accent.', art: { color: '#E11D48', deep: '#9F1239', accent: '#2DD4BF', jet: '#3D0F1E', smoke: '#FFE3EA', mode: 'light' } },
    { id: 'sky-paper', name: 'Sky Paper', rarity: 'LEGENDARY', price: 5400, description: 'A light-mode theme: pale sky backgrounds, ocean blue buttons and an orange accent.', art: { color: '#0EA5E9', deep: '#0369A1', accent: '#FB923C', jet: '#0C2D48', smoke: '#DDF1FF', mode: 'light' } },
    { id: 'sand-dune', name: 'Sand Dune', rarity: 'LEGENDARY', price: 5900, description: 'A light-mode theme: warm sand backgrounds, terracotta buttons and a turquoise accent.', art: { color: '#C2410C', deep: '#7C2D12', accent: '#2DD4BF', jet: '#3A2A1A', smoke: '#F6E7CF', mode: 'light' } },
    { id: 'ember-black', name: 'Ember Black', rarity: 'LEGENDARY', price: 6000, description: 'A dark-mode theme: charred brown-black backgrounds, glowing orange buttons and a sky blue accent.', art: { color: '#FB923C', deep: '#C2410C', accent: '#38BDF8', jet: '#1C1209', smoke: '#FBF1E3', mode: 'dark' } },
    { id: 'crimson-eclipse', name: 'Crimson Eclipse', rarity: 'MYTHIC', price: 9000, passOnly: true, description: 'A dark-mode theme: near-black red backgrounds, blazing crimson buttons and an amber accent.', art: { color: '#FF3B5C', deep: '#9F1239', accent: '#FDBA74', jet: '#14070B', smoke: '#FFE9EC', mode: 'dark' } },
    { id: 'royal-velvet', name: 'Royal Velvet', rarity: 'LEGENDARY', price: 6200, description: 'A dark-mode theme: deep indigo backgrounds, periwinkle buttons and a lemon accent.', art: { color: '#818CF8', deep: '#4338CA', accent: '#FDE047', jet: '#1E1B4B', smoke: '#EEF0FF', mode: 'dark' } },
  ],
})