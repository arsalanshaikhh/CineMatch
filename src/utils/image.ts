import { IMAGE_BASE, BACKDROP_BASE } from '@/lib/tmdb'

export function getPosterUrl(posterPath: string | null | undefined): string {
  if (!posterPath) return '/no-poster.png'
  return `${IMAGE_BASE}${posterPath}`
}

export function getBackdropUrl(backdropPath: string | null | undefined): string {
  if (!backdropPath) return '/no-poster.png'
  return `${BACKDROP_BASE}${backdropPath}`
}

export function getProviderLogoUrl(logoPath: string): string {
  return `https://image.tmdb.org/t/p/w45${logoPath}`
}
