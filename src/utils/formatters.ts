export function formatYear(releaseDate: string | undefined): string {
  if (!releaseDate) return '—'
  return releaseDate.slice(0, 4)
}

export function formatRating(voteAverage: number | undefined): string {
  if (voteAverage === undefined) return '—'
  return voteAverage.toFixed(1)
}

export function formatRuntime(minutes: number | undefined): string {
  if (!minutes) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return `${str.slice(0, maxLength - 1)}…`
}
