import type { MatchHead, MatchView, TurnRow } from './match-view'

const time = (iso: string) => {
  const t = Date.parse(iso)
  return Number.isNaN(t) ? 0 : t
}

/**
 * A szerver-visszaigazolás vagy a realtime jelzés alkalmazása a meccsre. Idempotens: a már ismertnél régebbi
 * (`updatedAt`) állapotot eldobja, az ugyanolyat újra alkalmazza (a visszavonás is előre lépő időbélyeggel érkezik).
 */
export function applyHead(view: MatchView, head: MatchHead): MatchView {
  if (time(head.updatedAt) < time(view.updatedAt)) return view
  return { ...view, ...head }
}

/** Új kör a listában (sorszám szerint rendezve); a már meglévő sorszámot nem duplázza. */
export function addTurn(view: MatchView, turn: TurnRow): MatchView {
  if (view.turns.some((t) => t.seq === turn.seq)) return view
  const turns = [...view.turns, turn].sort((a, b) => a.seq - b.seq)
  return { ...view, turns }
}

/** Törölt kör (visszavonás) eltávolítása. */
export function removeTurn(view: MatchView, id: string): MatchView {
  if (!view.turns.some((t) => t.id === id)) return view
  return { ...view, turns: view.turns.filter((t) => t.id !== id) }
}

/** A realtime jelzésből kiolvasott változás. */
export type Change = { kind: 'head'; head: MatchHead } | { kind: 'turn-added'; turn: TurnRow } | { kind: 'turn-removed'; id: string }

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * A `match:<id>` csatorna jelzésének értelmezése (az adatbázis trigger formája: `{ table, op, id, row }`, a sor oszlopnevei snake_case).
 * Ismeretlen vagy hiányos jelzésre null.
 */
export function parseBroadcast(payload: unknown): Change | null {
  if (!isRecord(payload) || !isRecord(payload.row)) return null
  const { table, op, row } = payload

  if (table === 'matches' && op === 'UPDATE') {
    if (typeof row.version !== 'number' || typeof row.status !== 'string' || typeof row.updated_at !== 'string') return null
    return {
      kind: 'head',
      head: {
        status: row.status as MatchHead['status'],
        state: (row.state ?? null) as MatchHead['state'],
        version: row.version,
        startingTeamId: typeof row.starting_team_id === 'string' ? row.starting_team_id : null,
        currentTeamId: typeof row.current_team_id === 'string' ? row.current_team_id : null,
        winnerTeamId: typeof row.winner_team_id === 'string' ? row.winner_team_id : null,
        endedAt: typeof row.ended_at === 'string' ? row.ended_at : null,
        updatedAt: row.updated_at,
      },
    }
  }

  if (table === 'turns') {
    if (op === 'DELETE' && typeof row.id === 'string') return { kind: 'turn-removed', id: row.id }
    if (op === 'INSERT') {
      const { id, seq, team_id, player_id, score, darts_thrown, darts, forced, checkout_attempts, created_at } = row
      if (typeof id !== 'string' || typeof seq !== 'number' || typeof team_id !== 'string' || typeof player_id !== 'string') return null
      if (typeof score !== 'number' || typeof darts_thrown !== 'number' || typeof created_at !== 'string') return null
      return {
        kind: 'turn-added',
        turn: {
          id,
          seq,
          teamId: team_id,
          playerId: player_id,
          score,
          dartsThrown: darts_thrown,
          darts: Array.isArray(darts) ? (darts as TurnRow['darts']) : null,
          forced: forced === true,
          checkoutAttempts: typeof checkout_attempts === 'number' ? checkout_attempts : null,
          createdAt: created_at,
        },
      }
    }
  }
  return null
}

/** Egy változás alkalmazása a gyorsítótárban lévő meccsre. */
export function applyChange(view: MatchView, change: Change): MatchView {
  switch (change.kind) {
    case 'head':
      return applyHead(view, change.head)
    case 'turn-added':
      return addTurn(view, change.turn)
    case 'turn-removed':
      return removeTurn(view, change.id)
  }
}