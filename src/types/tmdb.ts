export interface TMDBGenre {
  id: number
  name: string
}

export interface TMDBWatchProvider {
  provider_id: number
  provider_name: string
  logo_path: string
  display_priority: number
}

export interface TMDBMovie {
  id: number
  title: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  genres?: TMDBGenre[]
  runtime?: number
  homepage?: string
  tagline?: string
}

export interface EnrichedMovie extends TMDBMovie {
  providers: TMDBWatchProvider[]
}

export interface TMDBDiscoverResponse {
  page: number
  total_pages: number
  total_results: number
  results: TMDBMovie[]
}

export interface TMDBWatchProvidersResponse {
  id: number
  results: Record<string, {
    flatrate?: TMDBWatchProvider[]
    rent?: TMDBWatchProvider[]
    buy?: TMDBWatchProvider[]
    link?: string
  }>
}

export interface TMDBGenreListResponse {
  genres: TMDBGenre[]
}
