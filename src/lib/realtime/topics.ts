/** A realtime csatornák nevei: egyetlen helyen, hogy a kliens és az SQL szabályok ugyanazt a nevet használják. */
export const topic = {
    /** A klub elfogadott tagjai kapják. */
    club: (clubId: string) => `club:${clubId}`,
    /** Csak maga a felhasználó kapja. */
    user: (userId: string) => `user:${userId}`,
    /** A meccs játékosai és (klub-meccsnél) a klub elfogadott tagjai kapják. */
    match: (matchId: string) => `match:${matchId}`,
  } as const