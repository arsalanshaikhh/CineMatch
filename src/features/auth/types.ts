export type AuthTab = 'signin' | 'signup'

export interface AuthState {
  tab: AuthTab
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
