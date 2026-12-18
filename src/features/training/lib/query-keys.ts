export const trainingKeys = {
  all: ['training'] as const,
  home: ['training', 'home'] as const,
  active: (mode: string) => ['training', 'active', mode] as const,
  session: (id: string) => ['training', 'session', id] as const,
}
