import { useState, useEffect, useRef, useCallback } from 'react'
import { discoverMovies, batchWatchProviders } from '@/lib/tmdb'
import { supabase } from '@/lib/supabase'
import type { EnrichedMovie, TMDBMovie } from '@/types/tmdb'
import type { Filters } from '@/types/app'

const PREFETCH_THRESHOLD = 3

export function useMovies(filters: Filters, coupleId: string | null) {
  const [queue, setQueue] = useState<EnrichedMovie[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isExhausted, setIsExhausted] = useState(false)

  const pageRef = useRef(1)
  const seenIdsRef = useRef<Set<number>>(new Set())
  const isFetchingRef = useRef(false)

  const loadSeenIds = useCallback(async () => {
    if (!coupleId) return
    const { data } = await supabase
      .from('swipes')
      .select('tmdb_movie_id')
      .eq('couple_id', coupleId)
    if (data) {
      data.forEach(r => seenIdsRef.current.add(r.tmdb_movie_id))
    }
  }, [coupleId])

  const fetchPage = useCallback(async () => {
    if (isFetchingRef.current || isExhausted) return
    isFetchingRef.current = true

    try {
      const response = await discoverMovies(filters, pageRef.current)
      const fresh: TMDBMovie[] = response.results.filter(m => !seenIdsRef.current.has(m.id))

      if (fresh.length === 0 && pageRef.current >= response.total_pages) {
        setIsExhausted(true)
        setIsLoading(false)
        return
      }

      const providerMap = await batchWatchProviders(
        fresh.map(m => m.id),
        filters.region,
      )

      const enriched: EnrichedMovie[] = fresh.map(m => ({
        ...m,
        providers: providerMap.get(m.id) ?? [],
      }))

      enriched.forEach(m => seenIdsRef.current.add(m.id))
      setQueue(q => [...q, ...enriched])
      pageRef.current++

      if (pageRef.current > response.total_pages) {
        setIsExhausted(true)
      }
    } finally {
      isFetchingRef.current = false
      setIsLoading(false)
    }
  }, [filters, isExhausted])

  useEffect(() => {
    pageRef.current = 1
    seenIdsRef.current = new Set()
    setQueue([])
    setIsLoading(true)
    setIsExhausted(false)

    loadSeenIds().then(() => fetchPage())
  }, [loadSeenIds, fetchPage])

  useEffect(() => {
    if (!isLoading && queue.length < PREFETCH_THRESHOLD && !isExhausted) {
      fetchPage()
    }
  }, [queue.length, isLoading, isExhausted, fetchPage])

  const removeFromQueue = useCallback((movieId: number) => {
    setQueue(q => q.filter(m => m.id !== movieId))
  }, [])

  const addToQueueFront = useCallback((movie: EnrichedMovie) => {
    setQueue(q => [movie, ...q])
  }, [])

  return {
    queue,
    isLoading,
    isExhausted,
    removeFromQueue,
    addToQueueFront,
  }
}
