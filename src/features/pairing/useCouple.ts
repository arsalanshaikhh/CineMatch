import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Couple } from '@/types/supabase'

function generateInviteCode(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase()
}

interface CoupleHookState {
  couple: Couple | null
  isLoading: boolean
  partnerId: string | null
}

export function useCouple(userId: string | null) {
  const [state, setState] = useState<CoupleHookState>({
    couple: null,
    isLoading: true,
    partnerId: null,
  })

  const fetchCouple = useCallback(async () => {
    if (!userId) {
      setState({ couple: null, isLoading: false, partnerId: null })
      return
    }
    setState(s => ({ ...s, isLoading: true }))
    const { data } = await supabase
      .from('couples')
      .select('*')
      .or(`user_a.eq.${userId},user_b.eq.${userId}`)
      .eq('status', 'active')
      .single()

    if (data) {
      const partnerId = data.user_a === userId ? data.user_b : data.user_a
      setState({ couple: data, isLoading: false, partnerId })
    } else {
      setState({ couple: null, isLoading: false, partnerId: null })
    }
  }, [userId])

  useEffect(() => { fetchCouple() }, [fetchCouple])

  const createCouple = useCallback(async (): Promise<string | null> => {
    if (!userId) return 'Not authenticated'
    setState(s => ({ ...s, isLoading: true }))

    const inviteCode = generateInviteCode()
    const { data, error } = await supabase
      .from('couples')
      .insert({ user_a: userId, invite_code: inviteCode })
      .select()
      .single()

    if (error || !data) {
      setState(s => ({ ...s, isLoading: false }))
      return error?.message ?? 'Failed to create session'
    }

    setState({ couple: data, isLoading: false, partnerId: null })
    return null
  }, [userId])

  const joinCouple = useCallback(async (code: string): Promise<string | null> => {
    if (!userId) return 'Not authenticated'
    setState(s => ({ ...s, isLoading: true }))

    const { data: couple, error: fetchError } = await supabase
      .from('couples')
      .select('*')
      .eq('invite_code', code.toUpperCase())
      .eq('status', 'pending')
      .single()

    if (fetchError || !couple) {
      setState(s => ({ ...s, isLoading: false }))
      return 'Invalid or expired invite code'
    }

    if (couple.user_a === userId) {
      setState(s => ({ ...s, isLoading: false }))
      return 'This is your own invite code'
    }

    const { data, error: updateError } = await supabase
      .from('couples')
      .update({ user_b: userId, status: 'active' })
      .eq('id', couple.id)
      .select()
      .single()

    if (updateError || !data) {
      setState(s => ({ ...s, isLoading: false }))
      return updateError?.message ?? 'Failed to join session'
    }

    setState({ couple: data, isLoading: false, partnerId: data.user_a })
    return null
  }, [userId])

  const leaveCouple = useCallback(async () => {
    if (!state.couple || !userId) return
    await supabase
      .from('couples')
      .update({ status: 'pending', user_b: null })
      .eq('id', state.couple.id)
    setState({ couple: null, isLoading: false, partnerId: null })
  }, [state.couple, userId])

  return {
    couple: state.couple,
    isLoading: state.isLoading,
    partnerId: state.partnerId,
    createCouple,
    joinCouple,
    leaveCouple,
    refresh: fetchCouple,
  }
}
