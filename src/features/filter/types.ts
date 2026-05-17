import type { TMDBGenre } from '@/types/tmdb'
import type { MoodKey } from '@/types/app'

export interface FilterPageState {
  genres: TMDBGenre[]
  selectedGenres: number[]
  selectedMoods: MoodKey[]
  selectedProviders: number[]
  minRating: number
  isLoadingGenres: boolean
}
