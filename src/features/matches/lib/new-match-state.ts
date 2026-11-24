import type { CreateMatchInput } from '../schemas/match.schemas'

export const TEAM_LETTERS = ['A', 'B', 'C', 'D'] as const
export const MAX_TEAMS = 4
export const MAX_PLAYERS = 4

/** A csapatszín-választó 10 színe. */
export const TEAM_COLORS = ['#F59E0B', '#2DD4BF', '#0D9488', '#FACC15', '#38BDF8', '#F87171', '#84CC16', '#F472B6', '#D6B98C', '#64748B'] as const
const TEAM_ICONS = ['dart', 'shield', 'bolt', 'crown'] as const

export type Source = { kind: 'CLUB'; clubId: string | null } | { kind: 'FRIENDS' }

/** Egy választható játékos: klub-meccsnél klubtag (memberId), barát-meccsnél user (userId). */
export interface Candidate { key: string; memberId?: string; userId?: string; name: string; image: string | null; isGuest: boolean }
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

/**
 * Random csapatok: a kiválasztott játékosokat összekeveri és körbeosztja a csapatok között
 * (így a létszámok legfeljebb eggyel térnek el). A csapatok neve, színe és ikonja megmarad.
 */
export function randomTeams(existing: TeamDraft[], count: number, players: Candidate[]): TeamDraft[] {
  const base = count > existing.length ? addTeams(existing, count) : existing.slice(0, count)
  const buckets: Candidate[][] = base.map(() => [])
  shuffle(players).forEach((p, i) => buckets[i % base.length]?.push(p))
  return base.map((t, i) => ({ ...t, players: buckets[i] ?? [] }))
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
    teams: teams.map((t) => ({
      name: t.name.trim(),
      color: t.color,
      icon: t.icon,
      players: t.players.map((p) => (club ? { memberId: p.memberId } : { userId: p.userId })),
    })),
  }
}