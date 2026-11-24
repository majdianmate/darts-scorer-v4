export const clubKeys = {
    all: ['clubs'] as const,
    list: ['clubs', 'list'] as const,
    detail: (id: string) => ['clubs', 'detail', id] as const,
    members: (id: string) => ['clubs', 'members', id] as const,
    squads: (id: string) => ['clubs', 'squads', id] as const,
    invites: (id: string) => ['clubs', 'invites', id] as const,
    incoming: ['clubs', 'incoming'] as const,
    sent: ['clubs', 'sent'] as const,
    search: (term: string, clubId?: string) => ['clubs', 'search', clubId ?? 'any', term] as const,
  }