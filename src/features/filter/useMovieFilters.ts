import { useState, useEffect, useCallback } from 'react'
import { getGenres, MOOD_GENRES } from '@/lib/tmdb'
import type { TMDBGenre } from '@/types/tmdb'
import type { MoodKey } from '@/types/app'

interface FiltersState {
  genres: TMDBGenre[]
  selectedGenres: number[]
  selectedMoods: MoodKey[]
  selectedProviders: number[]
  minRating: number
  isLoadingGenres: boolean
}

export function useMovieFilters() {
  const [state, setState] = useState<FiltersState>({
    genres: [],
    selectedGenres: [],
    selectedMoods: [],
    selectedProviders: [],
    minRating: 0,
    isLoadingGenres: true,
  })

  useEffect(() => {
    getGenres().then(genres => {
      setState(s => ({ ...s, genres, isLoadingGenres: false }))
    })
  }, [])

  const toggleGenre = useCallback((id: number) => {
    setState(s => ({
      ...s,
      selectedGenres: s.selectedGenres.includes(id)
        ? s.selectedGenres.filter(g => g !== id)
        : [...s.selectedGenres, id],
    }))
  }, [])

  const toggleMood = useCallback((mood: MoodKey) => {
    setState(s => {
      const moodGenreIds = MOOD_GENRES[mood] ?? []
      const isSelected = s.selectedMoods.includes(mood)

      const nextMoods = isSelected
        ? s.selectedMoods.filter(m => m !== mood)
        : [...s.selectedMoods, mood]

      let nextGenres = [...s.selectedGenres]
      if (isSelected) {
        // Remove genre IDs that belonged only to this mood
        const otherMoodGenres = new Set(
          nextMoods.flatMap(m => MOOD_GENRES[m] ?? [])
        )
        nextGenres = nextGenres.filter(id => !moodGenreIds.includes(id) || otherMoodGenres.has(id))
      } else {
        moodGenreIds.forEach(id => {
          if (!nextGenres.includes(id)) nextGenres.push(id)
        })
      }

      return { ...s, selectedMoods: nextMoods, selectedGenres: nextGenres }
    })
  }, [])

  const toggleProvider = useCallback((id: number) => {
    setState(s => ({
      ...s,
      selectedProviders: s.selectedProviders.includes(id)
        ? s.selectedProviders.filter(p => p !== id)
        : [...s.selectedProviders, id],
    }))
  }, [])

  const setMinRating = useCallback((rating: number) => {
    setState(s => ({ ...s, minRating: rating }))
  }, [])

  const resetFilters = useCallback(() => {
    setState(s => ({
      ...s,
      selectedGenres: [],
      selectedMoods: [],
      selectedProviders: [],
      minRating: 0,
    }))
  }, [])

  return {
    genres: state.genres,
    selectedGenres: state.selectedGenres,
    selectedMoods: state.selectedMoods,
    selectedProviders: state.selectedProviders,
    minRating: state.minRating,
    isLoadingGenres: state.isLoadingGenres,
    toggleGenre,
    toggleMood,
    toggleProvider,
    setMinRating,
    resetFilters,
    activeFiltersCount:
      state.selectedMoods.length + state.selectedProviders.length + (state.minRating > 0 ? 1 : 0),
  }
}
