import type { ComponentType, ReactNode } from 'react'

/**
 * A beállítások oldal szekció-regisztere.
 * Új szekció egy másik feature-ből: `src/features/<feature>/settings.section.tsx`, a default exportja `defineSettingsSection({...})`.
 * Ide (és a settings-page.tsx-be) nem kell nyúlni, a fájlt a glob magától megtalálja.
 */
export interface SettingsSectionDef {
  id: string
  title: string
  hint: string
  /** Sorrend az oldalon (kisebb = feljebb). A beépített szekciók: 10, 40, 50, 60, 70, 100. */
  order: number
  Component: ComponentType
}

export const defineSettingsSection = (d: SettingsSectionDef): SettingsSectionDef => d

/** Egy kirajzolandó szekció: a beépítettek a profilt is megkapják. */
export interface SettingsEntry {
  id: string
  title: string
  hint: string
  order: number
  danger?: boolean
  render: () => ReactNode
}

/** A számozott, sorba rendezett lista: az azonosítók egyediek, a sorszám "01", "02", ... */
export function buildSettingsSections(core: SettingsEntry[], registered: SettingsSectionDef[]) {
  const all: SettingsEntry[] = [
    ...core,
    ...registered.map((s) => ({ id: s.id, title: s.title, hint: s.hint, order: s.order, render: () => <s.Component /> })),
  ]
  const ids = new Set<string>()
  for (const s of all) {
    if (ids.has(s.id)) throw new Error(`Duplicate settings section id: ${s.id}`)
    ids.add(s.id)
  }
  return all
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .map((s, i) => ({ ...s, n: String(i + 1).padStart(2, '0'), delay: Math.min(i * 40, 300) }))
}

const modules = import.meta.glob<{ default: SettingsSectionDef }>('../../*/settings.section.tsx', { eager: true })

/** A feature-ök által regisztrált szekciók. */
export const REGISTERED_SECTIONS: SettingsSectionDef[] = Object.values(modules).map((m) => m.default)