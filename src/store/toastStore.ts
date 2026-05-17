import { create } from 'zustand'
import type { ToastItem, ToastType } from '@/types/app'

interface ToastStore {
  items: ToastItem[]
  add: (message: string, type?: ToastType, duration?: number) => void
  remove: (id: number) => void
  clear: () => void
}

export const useToastStore = create<ToastStore>((set) => ({
  items: [],
  add: (message, type = 'error', duration = 3500) => {
    const id = Date.now()
    set((s) => ({ items: [...s.items, { id, message, type, duration }] }))
    setTimeout(() => {
      set((s) => ({ items: s.items.filter((t) => t.id !== id) }))
    }, duration)
  },
  remove: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
  clear: () => set({ items: [] }),
}))

// Convenience function usable outside React components
export const toast = {
  error:   (msg: string) => useToastStore.getState().add(msg, 'error'),
  success: (msg: string) => useToastStore.getState().add(msg, 'success'),
  info:    (msg: string) => useToastStore.getState().add(msg, 'info'),
  warning: (msg: string) => useToastStore.getState().add(msg, 'warning'),
}
