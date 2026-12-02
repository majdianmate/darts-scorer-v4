import type { Prisma } from '#/generated/prisma/client'

/** A meccs-listák egyetlen közös lekérése: a meccs adatai + csapatok + játékosok (a név/kép a létrehozáskor másolt pillanatkép). */
export const matchListSelect = {
  id: true,
  status: true,
  startedAt: true,
  endedAt: true,
  createdById: true,
  clubId: true,
  club: { select: { id: true, name: true, color: true } },
  gameMode: true,
  matchFormat: true,
  numberOfLegs: true,
  setsToWin: true,
  starterMode: true,
  gameConfig: true,
  winnerTeamId: true,
  currentTeamId: true,
  teams: {
    orderBy: { order: 'asc' },
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
      order: true,
      currentPlayerId: true,
      players: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          name: true,
          image: true,
          userId: true,
          clubMemberId: true,
          order: true,
          /** A meccs ELO-változása (csak befejezett, rangsorolt meccsnél van kitöltve). */
          eloBefore: true,
          eloAfter: true,
          /** A játékos saját pontbeviteli módja és ELO-ja: a meccsoldalon a dobónak ez jelenik meg. */
          user: { select: { scoreEntry: true, elo: true, color: true } },
        },
      },
    },
  },
} satisfies Prisma.MatchSelect

/** A meccs-oldal lekérése: a lista adatai + kezdő csapat, legek és körök (az állás ebből számolódik). */
export const matchDetailSelect = {
  ...matchListSelect,
  startingTeamId: true,
  stats: true,
  legs: {
    orderBy: { number: 'asc' },
    select: { id: true, number: true, startingTeamId: true, startedAt: true, endedAt: true, winnerTeamId: true },
  },
  turns: {
    orderBy: { createdAt: 'asc' },
    select: { id: true, legId: true, teamId: true, playerId: true, score: true, darts: true, dartsThrown: true, forced: true, checkoutAttempts: true, createdAt: true },
  },
} satisfies Prisma.MatchSelect