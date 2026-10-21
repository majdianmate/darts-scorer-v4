// features/auth/lib/query-keys.ts
export const authKeys = {
    session: ['auth', 'session'] as const,
    profiles: ['auth', 'profile'] as const,
    profile: (userId: string) => ['auth', 'profile', userId] as const,
  }

  // features/auth/lib/query-keys.ts → egészítsd ki:
export const adminKeys = {
    users: ['admin', 'users'] as const,
  }