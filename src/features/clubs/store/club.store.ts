import { create } from 'zustand'
import type { CreateClubParams } from '../services/create-club.service'
import type { Club } from '../types/club.types'

type Status = 'idle' | 'submitting' | 'done' | 'error'

const emptyDraft: CreateClubParams = {
  name: '',
  color: '#0D9488',
  banner: null,
  icon: null,
  userIdsToInvite: [],
}

type ClubStore = {
  draft: CreateClubParams
  status: Status
  created: Club | null
  error: string | null

  setDraft: (patch: Partial<CreateClubParams>) => void
  submit: () => void
  reset: () => void
}

export const useClubStore = create<ClubStore>((set) => ({
  draft: emptyDraft,
  status: 'idle',
  created: null,
  error: null,

  setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
  submit: () => set({ status: 'submitting', error: null, created: null }),
  reset: () => set({ draft: emptyDraft, status: 'idle', created: null, error: null }),
}))