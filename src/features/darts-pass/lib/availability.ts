import type { PassDef } from './types'

/** Meddig szerezhető egy pass: határidő nélkül, még tart (hátralévő napokkal) vagy már lejárt. */
export type Availability =
  | { kind: 'endless' }
  | { kind: 'ends'; endsAt: Date; daysLeft: number }
  | { kind: 'ended'; endsAt: Date }

const DAY = 86_400_000

/** A pass elérhetősége a regiszter `endsAt` értékéből. A hátralévő napok felfelé kerekítve (az utolsó nap is "1 nap"). */
export function availability(def: Pick<PassDef, 'endsAt'>, now: Date = new Date()): Availability {
  if (!def.endsAt) return { kind: 'endless' }
  const endsAt = new Date(def.endsAt)
  const left = endsAt.getTime() - now.getTime()
  if (left <= 0) return { kind: 'ended', endsAt }
  return { kind: 'ends', endsAt, daysLeft: Math.ceil(left / DAY) }
}

/** A szalag két sora: a fő felirat és az alatta lévő kisebb; `urgent` = egy héten belül lejár (sürgős szín). */
export function ribbonText(a: Availability): { title: string; sub: string; urgent: boolean } {
  const date = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  switch (a.kind) {
    case 'endless':
      return { title: 'Endless', sub: 'Always available', urgent: false }
    case 'ends':
      return { title: a.daysLeft === 1 ? 'Last day' : `${a.daysLeft} days left`, sub: `Ends ${date(a.endsAt)}`, urgent: a.daysLeft <= 7 }
    case 'ended':
      return { title: 'Ended', sub: date(a.endsAt), urgent: true }
  }
}