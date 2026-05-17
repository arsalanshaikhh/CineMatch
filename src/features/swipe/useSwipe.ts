import { useRef, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { toast } from '@/store/toastStore'
import type { EnrichedMovie } from '@/types/tmdb'
import type { OptimisticSwipe } from './types'

interface UseSwipeOptions {
  userId: string
  coupleId: string
  removeFromQueue: (id: number) => void
  addToQueueFront: (movie: EnrichedMovie) => void
}

export function useSwipe({ userId, coupleId, removeFromQueue, addToQueueFront }: UseSwipeOptions) {
  const pendingRef = useRef<Map<number, OptimisticSwipe & { movie: EnrichedMovie }>>(new Map())

  const swipe = useCallback(async (movie: EnrichedMovie, liked: boolean) => {
    const movieId = movie.id

    // 1. Optimistic: remove instantly
    removeFromQueue(movieId)
    pendingRef.current.set(movieId, {
      movieId, liked,
      status: 'pending',
      timestamp: Date.now(),
      movie,
    })

    // 2. Persist to Supabase
    const { error } = await supabase
      .from('swipes')
      .insert({ user_id: userId, couple_id: coupleId, tmdb_movie_id: movieId, liked })

    const pending = pendingRef.current.get(movieId)
    if (!pending) return

    if (error) {
      // 23505 = duplicate, silently ignore (already swiped)
      if (error.code === '23505') {
        pendingRef.current.delete(movieId)
        return
      }
      // Rollback
      pending.status = 'failed'
      addToQueueFront(movie)
      pendingRef.current.delete(movieId)
      toast.error('Could not save swipe — try again')
    } else {
      pending.status = 'confirmed'
      pendingRef.current.delete(movieId)
    }
  }, [userId, coupleId, removeFromQueue, addToQueueFront])

  return { swipe }
}
