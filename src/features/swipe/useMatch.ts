import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { getMovieDetails } from '@/lib/tmdb'
import type { TMDBMovie } from '@/types/tmdb'

export function useMatch(coupleId: string | null) {
  const [matchedMovie, setMatchedMovie] = useState<TMDBMovie | null>(null)

  useEffect(() => {
    if (!coupleId) return

    const channel = supabase
      .channel(`matches:${coupleId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `couple_id=eq.${coupleId}`,
        },
        async (payload) => {
          const movieId = payload.new.tmdb_movie_id as number
          const movie = await getMovieDetails(movieId)
          if (movie) setMatchedMovie(movie)
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [coupleId])

  const dismissMatch = () => setMatchedMovie(null)

  return { matchedMovie, dismissMatch }
}
