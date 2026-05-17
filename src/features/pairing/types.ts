import type { Couple } from '@/types/supabase'

export type PairingMode = 'choose' | 'create' | 'join'

export interface CoupleState {
  couple: Couple | null
  isLoading: boolean
  error: string | null
  mode: PairingMode
}
