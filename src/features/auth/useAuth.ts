import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import type { Profile } from '@/types/supabase'
import type { SignInPayload, SignUpPayload } from './types'

interface AuthHookState {
  user: User | null
  profile: Profile | null
  isLoading: boolean
  isInitialized: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthHookState>({
    user: null,
    profile: null,
    isLoading: false,
    isInitialized: false,
  })

  const fetchProfile = useCallback(async (userId: string): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) return null
    return data
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        setState({ user: session.user, profile, isLoading: false, isInitialized: true })
      } else {
        setState(s => ({ ...s, isInitialized: true }))
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await fetchProfile(session.user.id)
        setState({ user: session.user, profile, isLoading: false, isInitialized: true })
      } else {
        setState({ user: null, profile: null, isLoading: false, isInitialized: true })
      }
    })

    return () => subscription.unsubscribe()
  }, [fetchProfile])

  const signIn = useCallback(async ({ email, password }: SignInPayload): Promise<string | null> => {
    setState(s => ({ ...s, isLoading: true }))
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setState(s => ({ ...s, isLoading: false }))
    if (error) return error.message
    return null
  }, [])

  const signUp = useCallback(async ({ email, password, username }: SignUpPayload): Promise<string | null> => {
    setState(s => ({ ...s, isLoading: true }))
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    })
    setState(s => ({ ...s, isLoading: false }))
    if (error) return error.message
    return null
  }, [])

  const signOut = useCallback(async () => {
    setState(s => ({ ...s, isLoading: true }))
    await supabase.auth.signOut()
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!state.user) return
    const profile = await fetchProfile(state.user.id)
    setState(s => ({ ...s, profile }))
  }, [state.user, fetchProfile])

  return {
    user: state.user,
    profile: state.profile,
    isLoading: state.isLoading,
    isInitialized: state.isInitialized,
    signIn,
    signUp,
    signOut,
    refreshProfile,
  }
}
