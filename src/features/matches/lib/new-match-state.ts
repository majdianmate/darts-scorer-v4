import { SQUAD_ICONS } from '#/features/clubs/lib/squad-icons'
import type { CreateMatchInput } from '../schemas/match.schemas'

export const TEAM_LETTERS = ['A', 'B', 'C', 'D'] as const
export const MAX_TEAMS = 4
export const MAX_PLAYERS = 4

/** A csapatszín-választó 10 színe. */
export const TEAM_COLORS = ['#F59E0B', '#2DD4BF', '#0D9488', '#FACC15', '#38BDF8', '#F87171', '#84CC16', '#F472B6', '#D6B98C', '#64748B'] as const
const TEAM_ICONS = ['dart', 'shield', 'bolt', 'crown'] as const

/** A csapatnév maximális hossza a generált neveknél. */
const MAX_NAME = 24
/** A csapatnév maximális hossza a beviteli mezőben. */
export const MAX_TEAM_NAME = 30

export type Source = { kind: 'CLUB'; clubId: string | null } | { kind: 'FRIENDS' }

/**
 * Egy választható játékos: klub-meccsnél klubtag (memberId), barát-meccsnél user (userId).
 * `elo`: a játékos ELO-ja (vendégnek / ismeretlennek nincs), a random csapatgenerálás ez alapján egyensúlyoz.
 * `color`: a játékos saját színe (a beállításaiból); a csapat ezt kapja (egyedül ez, többen az első szabad).
 */
export interface Candidate { key: string; memberId?: string; userId?: string; name: string; image: string | null; isGuest: boolean; elo?: number | null; color?: string | null }
export interface TeamDraft { id: string; name: string; color: string; icon: string | null; players: Candidate[] }

export interface MatchSettings {
  startingScore: 301 | 501 | 701 | 1001
  inMode: 'STRAIGHT' | 'DOUBLE'
  outMode: 'DOUBLE' | 'STRAIGHT' | 'MASTER'
  format: 'FIRST_TO' | 'BEST_OF'
  legs: number
  sets: boolean
  /** Szettnél: first to N szett (csak ha `sets` be van kapcsolva). */
  setsToWin: number
  starter: 'RANDOM' | 'BULL_OFF' | 'PICK'
  startingTeam: number
  /** Kiszállónál megkérdezi a nyilak számát (hiányzó érték = be). */
  askCheckout?: boolean
  /** Teljes képernyős pontszám + konfetti mentés után (hiányzó érték = be). */
  celebrate?: boolean
}

export const DEFAULT_SETTINGS: MatchSettings = {
  startingScore: 501,
  inMode: 'STRAIGHT',
  outMode: 'DOUBLE',
  format: 'FIRST_TO',
  legs: 3,
  sets: false,
  setsToWin: 3,
  starter: 'RANDOM',
  startingTeam: 0,
  askCheckout: true,
  celebrate: true,
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** Új csapatok a megadott darabszámig; mindegyik az első szabad színt kapja. */
export function addTeams(existing: TeamDraft[], count: number): TeamDraft[] {
  const out = [...existing]
  while (out.length < count) {
    const i = out.length
    const color = TEAM_COLORS.find((c) => !out.some((t) => same(t.color, c))) ?? TEAM_COLORS[i % TEAM_COLORS.length] ?? TEAM_COLORS[0]
    out.push({ id: crypto.randomUUID(), name: `Team ${i + 1}`, color, icon: TEAM_ICONS[i % TEAM_ICONS.length] ?? null, players: [] })
  }
  return out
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

const firstName = (n: string) => n.trim().split(/\s+/)[0] ?? n

/** Az egyedül lévő játékos neve, a beviteli mező hosszára vágva. */
export const soloName = (p: Candidate) => p.name.trim().slice(0, MAX_TEAM_NAME)

/**
 * A csapat színe a játékosok saját színéből: az első olyan, amit másik csapat nem használ (különben null).
 * Egyedül lévő játékosnál ez a saját színe.
 */
export function playersColor(players: Candidate[], taken: string[]): string | null {
  for (const p of players) {
    const c = p.color
    if (c && !taken.some((t) => same(t, c))) return c
  }
  return null
}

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

/**
 * Random csapatok ELO szerint kiegyensúlyozva: a kiválasztott játékosokat többször véletlenszerűen körbeosztja
 * a csapatok között (a létszámok legfeljebb eggyel térnek el), és azt a felosztást választja, ahol a csapatok
 * átlag-ELO-ja a legközelebb van egymáshoz; az egyformán jók közül véletlenszerűen.
 * A csapat színe a játékosai saját színe (ha van, és nincs ütközés), különben véletlen; az ikon véletlen,
 * a név a játékosaik nevéből áll össze.
 */
export function randomTeams(existing: TeamDraft[], count: number, players: Candidate[]): TeamDraft[] {
  const base = count > existing.length ? addTeams(existing, count) : existing.slice(0, count)
  const elo = eloOf(players)

  let best: Candidate[][][] = []
  let bestSpread = Infinity
  for (let t = 0; t < TRIES; t++) {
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
  // Mivel a szétosztás körbeosztás, a nagyobb létszámú csapatok mindig az elsők: ezt is keverjük
  const order = shuffle(base.map((_, i) => i))
  const sized = [...pick].sort((a, b) => b.length - a.length)
  const placed: Candidate[][] = base.map(() => [])
  sized.forEach((bucket, i) => {
    const target = order[i]
    if (target !== undefined) placed[target] = bucket
  })

  // A játékosok saját színe (ütközés nélkül), a többi csapat véletlen, egymástól különböző színt kap
  const used: string[] = []
  const fixed: (string | null)[] = placed.map((members) => {
    const c = playersColor(members, used)
    if (c) used.push(c)
    return c
  })
  const pool = shuffle([...TEAM_COLORS]).filter((c) => !used.some((u) => same(u, c)))
  const icons = shuffle([...SQUAD_ICONS] as string[])
  let next = 0

  return base.map((t, i) => {
    const members = placed[i] ?? []
    const color = fixed[i] ?? pool[next++ % Math.max(pool.length, 1)] ?? t.color
    return {
      ...t,
      name: teamName(members, `Team ${i + 1}`),
      color,
      icon: icons[i % icons.length] ?? t.icon,
      players: members,
    }
  })
}

/** Minden ok, ami miatt még nem indítható a meccs (üres = indulhat). */
export function problems(source: Source, teams: TeamDraft[]): string[] {
  const out: string[] = []
  if (source.kind === 'CLUB' && !source.clubId) out.push('Pick a club')
  teams.forEach((t, i) => {
    const name = t.name.trim()
    if (!name) out.push(`Team ${TEAM_LETTERS[i]} needs a name`)
    if (t.players.length === 0) out.push(`${name || `Team ${TEAM_LETTERS[i]}`} needs at least one player`)
  })
  const colors = teams.map((t) => t.color.toLowerCase())
  if (new Set(colors).size !== colors.length) out.push('Teams need different colours')
  return out
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))

export interface ThrowSlot { team: number; index: number; player: Candidate }

/**
 * A dobási sorrend: körönként minden csapat a soron következő játékosa dob (A1 B1 D1 A2 B2 D2 A1 B1 D3 …),
 * addig, amíg minden csapat egyszerre újra az elejére ér (a csapatméretek legkisebb közös többszöröse).
 */
export function throwOrder(teams: TeamDraft[]): ThrowSlot[] {
  const sizes = teams.map((t) => t.players.length).filter((n) => n > 0)
  if (sizes.length === 0) return []
  const rounds = sizes.reduce((l, n) => (l * n) / gcd(l, n), 1)
  const out: ThrowSlot[] = []
  for (let r = 0; r < rounds; r++) {
    teams.forEach((t, team) => {
      if (t.players.length === 0) return
      const index = r % t.players.length
      const player = t.players[index]
      if (player) out.push({ team, index, player })
    })
  }
  return out
}

export function buildInput(source: Source, s: MatchSettings, teams: TeamDraft[]): CreateMatchInput {
  const club = source.kind === 'CLUB'
  return {
    kind: source.kind,
    ...(club && source.clubId ? { clubId: source.clubId } : {}),
    startingScore: s.startingScore,
    inMode: s.inMode,
    outMode: s.outMode,
    format: s.format,
    legs: s.legs,
    setsToWin: s.sets ? s.setsToWin : null,
    starter: s.starter,
    startingTeam: s.starter === 'PICK' ? Math.min(s.startingTeam, teams.length - 1) : undefined,
    askCheckout: s.askCheckout ?? true,
    celebrate: s.celebrate ?? true,
    teams: teams.map((t) => ({
      name: t.name.trim(),
      color: t.color,
      icon: t.icon,
      players: t.players.map((p) => (club ? { memberId: p.memberId } : { userId: p.userId })),
    })),
  }
}