import { describe, expect, it } from 'vitest'
import { buildSettingsSections, defineSettingsSection, type SettingsEntry } from './settings-registry'

const core = (id: string, order: number): SettingsEntry => ({ id, title: id, hint: '', order, render: () => null })
const extra = (id: string, order: number) => defineSettingsSection({ id, title: id, hint: '', order, Component: () => null })

describe('settings registry', () => {
  it('sorrendbe rakja a szekciókat és számozza őket', () => {
    const out = buildSettingsSections([core('profile', 10), core('danger', 100)], [extra('color', 20)])
    expect(out.map((s) => `${s.n}:${s.id}`)).toEqual(['01:profile', '02:color', '03:danger'])
  })

  it('azonos sorrendnél az azonosító dönt', () => {
    const out = buildSettingsSections([core('b', 10), core('a', 10)], [])
    expect(out.map((s) => s.id)).toEqual(['a', 'b'])
  })

  it('duplikált azonosítóra hibát dob', () => {
    expect(() => buildSettingsSections([core('x', 1)], [extra('x', 2)])).toThrow(/Duplicate/)
  })
})