import type { CreateMatchInput } from '../schemas/create-match.schema'
import { isModeAvailable } from '../settings/game-modes'
import { buildSettingsInput, DEFAULT_SETTINGS, type NewMatchSettings } from './new-match-state'
import { addTeams, refreshTeams, teamsError, type Candidate, type Lookup, type TeamDraft } from './teams'

/** A létrehozó modal lépései, sorrendben. */
export const STEPS = ['source', 'settings', 'teams', 'overview'] as const
export type Step = (typeof STEPS)[number]
export const STEP_LABELS: Record<Step, string> = { source: 'Source', settings: 'Settings', teams: 'Teams', overview: 'Overview' }

export type MatchKind = CreateMatchInput['kind']

export interface Draft {
  kind: MatchKind
  clubId: string | null
  settings: NewMatchSettings
  teams: TeamDraft[]
  /** ELO Shield használata ebben a meccsen (a létrehozó saját játékosára). */
  useShield: boolean
}

export function initialDraft(clubId?: string): Draft {
  return { kind: clubId ? 'CLUB' : 'FRIENDS', clubId: clubId ?? null, settings: DEFAULT_SETTINGS, teams: addTeams([], 2), useShield: false }
}

/** A forrás (barátok / klub) váltása: más a jelöltek köre, ezért a már beosztott játékosok kiürülnek. */
export function withSource(d: Draft, kind: MatchKind, clubId: string | null): Draft {
  if (d.kind === kind && d.clubId === clubId) return d
  const emptied = d.teams.map((t) => ({ ...t, players: [] }))
  return { ...d, kind, clubId, teams: refreshTeams(emptied, new Map()) }
}

export const teamNamesOf = (d: Draft) => d.teams.map((t) => t.name)

/** Hiba, amiért az adott lépésből nem lehet tovább (null = rendben). */
export function stepError(d: Draft, step: Step): string | null {
  switch (step) {
    case 'source':
      return d.kind === 'CLUB' && !d.clubId ? 'Pick a club.' : null
    case 'settings':
      return isModeAvailable(d.settings.mode) ? null : 'This game mode is not playable yet.'
    case 'teams':
      return teamsError(d.teams)
    case 'overview':
      return null
  }
}

/** Az első hibás lépés (a létrehozás előtti végső ellenőrzéshez). */
export function firstError(d: Draft): { step: Step; message: string } | null {
  for (const step of STEPS) {
    const message = stepError(d, step)
    if (message) return { step, message }
  }
  return null
}

/**
 * A szervernek küldendő bemenet. Klub-meccsnél `memberId`, barát-meccsnél `userId` megy a játékosokkal
 * (ugyanaz az alak, mint a `createMatchSchema`). A létrehozás előtt a `firstError` ellenőrzi a vázlatot.
 */
export function buildCreateInput(d: Draft, byKey: Lookup): CreateMatchInput {
  const settings = { ...buildSettingsInput(d.settings, d.teams.length), useShield: d.useShield || undefined }
  const team = (t: TeamDraft) => ({ name: t.name.trim(), color: t.color, icon: t.icon })

  if (d.kind === 'CLUB') {
    if (!d.clubId) throw new Error('Pick a club.')
    return {
      kind: 'CLUB',
      clubId: d.clubId,
      ...settings,
      teams: d.teams.map((t) => ({
        ...team(t),
        players: t.players.flatMap((key) => {
          const memberId = byKey.get(key)?.memberId
          return memberId ? [{ memberId }] : []
        }),
      })),
    }
  }
  return {
    kind: 'FRIENDS',
    ...settings,
    teams: d.teams.map((t) => ({
      ...team(t),
      players: t.players.flatMap((key) => {
        const userId = byKey.get(key)?.userId
        return userId ? [{ userId }] : []
      }),
    })),
  }
}

export interface Visit {
  teamIndex: number
  /** A játékos sorszáma a csapaton belül (0-tól). */
  index: number
  playerKey: string
}

/**
 * A dobási sorrend: a csapatok körbe-körbe, minden csapat a saját játékosait forgatja.
 * `startKnown`: igaz, ha a kezdő csapat már most eldőlt (Pick); különben a sorrend az 1. csapattól számolt mintája,
 * a valódi kezdőt sorsolás / bull-off dönti el.
 */
export function throwingOrder(d: Draft): { startKnown: boolean; startIndex: number; visits: Visit[] } {
  const n = d.teams.length
  const { starter, startingTeam } = d.settings.match
  const startKnown = starter === 'PICK'
  const startIndex = startKnown ? Math.min(startingTeam, n - 1) : 0
  const longest = Math.max(1, ...d.teams.map((t) => t.players.length))
  const used = d.teams.map(() => 0)
  const visits: Visit[] = []
  for (let i = 0; i < n * longest; i++) {
    const teamIndex = (startIndex + i) % n
    const team = d.teams[teamIndex]
    if (!team || team.players.length === 0) continue
    const k = used[teamIndex] ?? 0
    used[teamIndex] = k + 1
    const index = k % team.players.length
    const playerKey = team.players[index]
    if (playerKey) visits.push({ teamIndex, index, playerKey })
  }
  return { startKnown, startIndex, visits }
}

/** Olvasható szövegszín egy háttérszínhez. */
export function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m?.[1]) return '#fff'
  const n = parseInt(m[1], 16)
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#1F2937' : '#fff'
}

export type { Candidate }