export type MoodKey =
  | 'Funny'
  | 'Thrilling'
  | 'Romantic'
  | 'Scary'
  | 'Feel-Good'
  | 'Epic'
  | 'Thoughtful'

export interface Filters {
  genres: number[]
  providers: number[]
  region: string
  minRating: number
}

export type ToastType = 'error' | 'success' | 'info' | 'warning'

export interface ToastItem {
  id: number
  message: string
  type: ToastType
  duration?: number
}

export interface OptimisticSwipe {
  movieId: number
  liked: boolean
  status: 'pending' | 'confirmed' | 'failed'
  timestamp: number
}

export type PairingMode = 'choose' | 'create' | 'join'

export interface AuthState {
  tab: 'signin' | 'signup'
  isLoading: boolean
  error: string | null
}

export interface SignInPayload {
  email: string
  password: string
}

export interface SignUpPayload {
  email: string
  password: string
  username: string
}
