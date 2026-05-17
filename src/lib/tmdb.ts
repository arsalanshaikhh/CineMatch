import type {
  Filters,
  MoodKey,
} from '@/types/app'
import type {
  TMDBDiscoverResponse,
  TMDBGenre,
  TMDBGenreListResponse,
  TMDBMovie,
  TMDBWatchProvider,
  TMDBWatchProvidersResponse,
} from '@/types/tmdb'

const BASE_URL = import.meta.env.VITE_TMDB_BASE_URL as string
const API_KEY  = import.meta.env.VITE_TMDB_API_KEY  as string

export const IMAGE_BASE    = import.meta.env.VITE_TMDB_IMAGE_BASE as string
export const BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280'

async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`)
  url.searchParams.set('api_key', API_KEY)
  url.searchParams.set('language', 'en-US')
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v))
    }
  }
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${path}`)
  return res.json() as Promise<T>
}

export async function getGenres(): Promise<TMDBGenre[]> {
  const data = await tmdbFetch<TMDBGenreListResponse>('/genre/movie/list')
  return data.genres
}

export async function discoverMovies(filters: Partial<Filters> = {}, page = 1): Promise<TMDBDiscoverResponse> {
  const params: Record<string, string | number | boolean> = {
    sort_by: 'popularity.desc',
    include_adult: false,
    include_video: false,
    page,
    'vote_average.gte': filters.minRating ?? 6,
    'vote_count.gte': 100,
  }
  if (filters.genres?.length) params['with_genres'] = filters.genres.join(',')
  if (filters.providers?.length) {
    params['with_watch_providers'] = filters.providers.join('|')
    params['watch_region'] = filters.region ?? 'US'
  }
  return tmdbFetch<TMDBDiscoverResponse>('/discover/movie', params)
}

export async function getWatchProviders(movieId: number, region = 'US'): Promise<TMDBWatchProvider[]> {
  const data = await tmdbFetch<TMDBWatchProvidersResponse>(`/movie/${movieId}/watch/providers`)
  const regionData = data.results?.[region]
  return regionData?.flatrate ?? regionData?.rent ?? []
}

export async function getMovieDetails(movieId: number): Promise<TMDBMovie> {
  return tmdbFetch<TMDBMovie>(`/movie/${movieId}`)
}

export async function batchWatchProviders(
  movieIds: number[],
  region = 'US',
): Promise<Map<number, TMDBWatchProvider[]>> {
  const entries = await Promise.all(
    movieIds.map(async (id) => [id, await getWatchProviders(id, region)] as const)
  )
  return new Map(entries)
}

// Mood → TMDB genre IDs
export const MOOD_GENRES: Record<MoodKey, number[]> = {
  Funny:       [35],
  Thrilling:   [28, 53],
  Romantic:    [10749],
  Scary:       [27],
  'Feel-Good': [35, 10751],
  Epic:        [12, 14],
  Thoughtful:  [18],
}

export const MOOD_EMOJIS: Record<MoodKey, string> = {
  Funny:       '😂',
  Thrilling:   '⚡',
  Romantic:    '💕',
  Scary:       '👻',
  'Feel-Good': '✨',
  Epic:        '🔥',
  Thoughtful:  '🎭',
}

export const STREAMING_PROVIDERS = [
  { id: 8,   name: 'Netflix' },
  { id: 9,   name: 'Prime' },
  { id: 337, name: 'Disney+' },
  { id: 350, name: 'Apple TV+' },
  { id: 384, name: 'Max' },
  { id: 15,  name: 'Hulu' },
  { id: 386, name: 'Peacock' },
] as const
