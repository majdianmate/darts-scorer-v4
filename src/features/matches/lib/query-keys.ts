export const matchKeys = {
    all: ['matches'] as const,
    list: ['matches', 'list'] as const,
    club: (clubId: string) => ['matches', 'club', clubId] as const,
    detail: (id: string) => ['matches', 'detail', id] as const,
  }