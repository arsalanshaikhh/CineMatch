import { create } from 'zustand'
import type { Filters } from '@/types/app'

interface SessionStore {
  filters: Filters
  setFilters: (f: Filters) => void
  resetFilters: () => void
}

const defaultFilters: Filters = {
  genres: [],
  providers: [],
  region: 'US',
  minRating: 0,
}

export const useSessionStore = create<SessionStore>((set) => ({
  filters: defaultFilters,
  setFilters: (filters) => set({ filters }),
  resetFilters: () => set({ filters: defaultFilters }),
}))
