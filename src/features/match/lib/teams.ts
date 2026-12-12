import { SQUAD_ICONS } from '#/features/clubs/components/squad-icon'

export const TEAM_LETTERS = ['A', 'B', 'C', 'D'] as const
export const MIN_TEAMS = 2
export const MAX_TEAMS = 4
export const MAX_PLAYERS = 4
/** A csapatnév maximális hossza a beviteli mezőben. */
export const MAX_TEAM_NAME = 30
/** A generált csapatnév maximális hossza. */
const MAX_NAME = 24

/** A csapatszín-választó 10 színe. */
export const TEAM_COLORS = ['#F59E0B', '#2DD4BF', '#0D9488', '#FACC15', '#38BDF8', '#F87171', '#84CC16', '#F472B6', '#D6B98C', '#64748B'] as const
const TEAM_ICONS = ['dart', 'shield', 'bolt', 'crown'] as const

/**
 * Egy választható játékos: klub-meccsnél klubtag (`memberId`), barát-meccsnél felhasználó (`userId`).
 * `elo`: a random csapatgenerálás ez alapján egyensúlyoz (vendégnek nincs).
 * `color`: a játékos saját színe (a beállításaiból): a csapat ezt kapja.
 */
export interface Candidate {
  key: string
  memberId?: string
  userId?: string
  name: string
  image: string | null
  isGuest: boolean
  elo?: number | null
  color?: string | null
  isMe?: boolean
}

export type Lookup = ReadonlyMap<string, Candidate>

export interface TeamDraft {
  /** Csak a felületnek (React key); nem megy el a szervernek. */
  id: string
  name: string
  color: string
  icon: string | null
  /** Igaz, amíg a nevet nem írták át kézzel: ilyenkor a játékosok nevéből generálódik. */
  autoName: boolean
  /** Igaz, amíg a színt nem választották kézzel: ilyenkor a játékosok saját színe (több színnél gradiens). */
  autoColor: boolean
  /** Játékosok (`Candidate.key`), a sorrend = a csapaton belüli dobási sorrend. */
  players: string[]
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
export const sameColor = same

/** Új csapatok a megadott darabszámig; mindegyik az első szabad színt kapja. */
export function addTeams(existing: TeamDraft[], count: number): TeamDraft[] {
  const out = [...existing]
  while (out.length < count) {
    const i = out.length
    const color = TEAM_COLORS.find((c) => !out.some((t) => same(t.color, c))) ?? TEAM_COLORS[i % TEAM_COLORS.length] ?? TEAM_COLORS[0]
    out.push({ id: crypto.randomUUID(), name: `Team ${i + 1}`, color, icon: TEAM_ICONS[i % TEAM_ICONS.length] ?? null, autoName: true, autoColor: true, players: [] })
  }
  return out
}

export const membersOf = (team: TeamDraft, byKey: Lookup): Candidate[] =>
  team.players.flatMap((k) => {
    const c = byKey.get(k)
    return c ? [c] : []
  })

const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? n

/** "A", "A & B", "A, B & C": a játékosok nevéből; ha hosszú, a keresztnevekből, végül levágva. */
export function teamName(players: Candidate[], fallback: string): string {
  const names = players.map((p) => p.name.trim()).filter(Boolean)
  if (names.length === 0) return fallback
  const join = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} & ${xs[xs.length - 1]}` : (xs[0] ?? ''))
  let name = join(names)
  if (name.length > MAX_NAME) name = join(names.map(firstName))
  if (name.length > MAX_NAME) name = name.slice(0, MAX_NAME).trimEnd()
  return name || fallback
}

/** A csapat színe a játékosok saját színéből: az első, amit másik csapat nem használ (különben null). */
export function playersColor(players: Candidate[], taken: string[]): string | null {
  for (const p of players) {
    const c = p.color
    if (c && !taken.some((t) => same(t, c))) return c
  }
  return null
}

/** A csapat tagjainak (különböző) saját színei. */
export function memberColors(team: TeamDraft, byKey: Lookup): string[] {
  const out: string[] = []
  for (const p of membersOf(team, byKey)) if (p.color && !out.some((c) => same(c, p.color ?? ''))) out.push(p.color)
  return out
}

/** A csapat háttere: automatikus színnél, ha több tagnak van saját színe, gradiens; különben a csapat színe. */
export function teamBackground(team: TeamDraft, byKey: Lookup): string {
  const colors = memberColors(team, byKey)
  return team.autoColor && colors.length > 1 ? `linear-gradient(90deg, ${colors.join(', ')})` : team.color
}

/**
 * Az automatikus név és szín frissítése a játékosok alapján (kézzel átírt név / szín marad).
 * Ha semmi nem változik, ugyanazt a tömböt adja vissza.
 */
export function refreshTeams(teams: TeamDraft[], byKey: Lookup): TeamDraft[] {
  let changed = false
  const out: TeamDraft[] = []
  teams.forEach((t, i) => {
    const members = membersOf(t, byKey)
    let next = t
    if (t.autoName) {
      const name = teamName(members, `Team ${i + 1}`)
      if (name !== t.name) next = { ...next, name }
    }
    if (t.autoColor) {
      const taken = [...out.map((x) => x.color), ...teams.slice(i + 1).map((x) => x.color)]
      const c = playersColor(members, taken)
      if (c && !same(c, t.color)) next = { ...next, color: c }
    }
    if (next !== t) changed = true
    out.push(next)
  })
  return changed ? out : teams
}

/** Véletlen sorrend (Fisher–Yates), az eredeti tömböt nem módosítja. */
export function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const x = a[i]
    const y = a[j]
    if (x === undefined || y === undefined) continue
    a[i] = y
    a[j] = x
  }
  return a
}

/** Ennyi véletlen szétosztást próbálunk ki, és a legkiegyensúlyozottabbat választjuk. */
const TRIES = 300

/** Egy ELO nélküli játékosnak a többiek átlagát adjuk (ha senkinek nincs, 1000). */
function eloOf(players: Candidate[]): (p: Candidate) => number {
  const known = players.map((p) => p.elo).filter((e): e is number => typeof e === 'number')
  const fallback = known.length > 0 ? known.reduce((s, e) => s + e, 0) / known.length : 1000
  return (p) => (typeof p.elo === 'number' ? p.elo : fallback)
}

/** A csapat tagjainak átlag-ELO-ja (kerekítve); null, ha egyiküknek sincs ELO-ja (vendég). */
export function teamElo(members: Candidate[]): number | null {
  const known = members.map((p) => p.elo).filter((e): e is number => typeof e === 'number')
  return known.length > 0 ? Math.round(known.reduce((s, e) => s + e, 0) / known.length) : null
}

/**
 * Random csapatok (alapból ELO szerint kiegyensúlyozva; `balance = false` esetén tisztán véletlen): a kiválasztott játékosokat többször véletlenszerűen körbeosztja
 * a csapatok között (a létszámok legfeljebb eggyel térnek el), és azt a felosztást választja, ahol a csapatok
 * átlag-ELO-ja a legközelebb van egymáshoz; az egyformán jók közül véletlenszerűen.
 * A név és a szín automatikus lesz (játékosok neve / saját színe), a többi csapat véletlen, különböző színt kap; az ikon véletlen.
 */
export function randomTeams(existing: TeamDraft[], count: number, players: Candidate[], balance = true): TeamDraft[] {
  const base = count > existing.length ? addTeams(existing, count) : existing.slice(0, count)
  const elo = eloOf(players)

  let best: Candidate[][][] = []
  let bestSpread = Infinity
  // Kiegyensúlyozás nélkül egyetlen véletlen szétosztás (a létszámok így is legfeljebb eggyel térnek el)
  for (let t = 0; t < (balance ? TRIES : 1); t++) {
    const buckets: Candidate[][] = base.map(() => [])
    shuffle(players).forEach((p, i) => buckets[i % base.length]?.push(p))
    const means = buckets.filter((b) => b.length > 0).map((b) => b.reduce((s, p) => s + elo(p), 0) / b.length)
    const spread = means.length > 1 ? Math.max(...means) - Math.min(...means) : 0
    if (spread < bestSpread - 1e-9) {
      bestSpread = spread
      best = [buckets]
    } else if (Math.abs(spread - bestSpread) <= 1e-9) {
      best.push(buckets)
    }
  }
  const pick = best[Math.floor(Math.random() * best.length)] ?? base.map(() => [])
  // A szétosztás körbeosztás, ezért a nagyobb létszámú csapatok mindig az elsők: ezt is keverjük
  const order = shuffle(base.map((_, i) => i))
  const sized = [...pick].sort((a, b) => b.length - a.length)
  const placed: Candidate[][] = base.map(() => [])
  sized.forEach((bucket, i) => {
    const target = order[i]
    if (target !== undefined) placed[target] = bucket
  })

  const used: string[] = []
  const fixed: (string | null)[] = placed.map((members) => {
    const c = playersColor(members, used)
    if (c) used.push(c)
    return c
  })
  const pool = shuffle([...TEAM_COLORS]).filter((c) => !used.some((u) => same(u, c)))
  const icons = shuffle([...SQUAD_ICONS] as string[])
  let next = 0

  return base.map((t, i) => ({
    ...t,
    color: fixed[i] ?? pool[next++ % Math.max(pool.length, 1)] ?? t.color,
    icon: icons[i % icons.length] ?? t.icon,
    autoName: true,
    autoColor: true,
    players: (placed[i] ?? []).map((p) => p.key),
  }))
}

/** A csapatok hibája (null = rendben). */
export function teamsError(teams: TeamDraft[]): string | null {
  if (teams.length < MIN_TEAMS || teams.length > MAX_TEAMS) return `A match needs ${MIN_TEAMS}–${MAX_TEAMS} teams.`
  for (const [i, t] of teams.entries()) {
    const name = t.name.trim()
    if (!name) return `Team ${TEAM_LETTERS[i]} needs a name.`
    if (t.players.length === 0) return `${name} needs at least one player.`
  }
  const colors = teams.map((t) => t.color.toLowerCase())
  if (new Set(colors).size !== colors.length) return 'Teams need different colours.'
  return null
}