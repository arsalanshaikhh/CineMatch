import type { EnrichedMovie } from '@/types/tmdb'
import MovieCard from '@/components/molecules/MovieCard'
import { MovieCardSkeleton } from '@/components/molecules/MovieCard'
import Spinner from '@/components/atoms/Spinner'
import Icon from '@/components/atoms/Icon'
import styles from './SwipeStack.module.css'

export interface SwipeStackProps {
  movies: EnrichedMovie[]
  loading: boolean
  exhausted: boolean
  onSwipe: (movieId: number, liked: boolean) => void
}

type StackIndex = 0 | 1 | 2

export default function SwipeStack({ movies, loading, exhausted, onSwipe }: SwipeStackProps) {
  if (loading && movies.length === 0) {
    return (
      <div className={styles.stack}>
        {([2, 1, 0] as StackIndex[]).map((i) => (
          <MovieCardSkeleton key={i} stackIndex={i} />
        ))}
      </div>
    )
  }

  if (exhausted && movies.length === 0) {
    return (
      <div className={styles.empty}>
        <Icon name="film" size={56} color="var(--color-text-tertiary)" />
        <p className={styles.emptyTitle}>You've seen everything!</p>
        <p className={styles.emptyHint}>Adjust your filters to discover more films.</p>
      </div>
    )
  }

  if (movies.length === 0) {
    return (
      <div className={styles.empty}>
        <Spinner size={44} />
      </div>
    )
  }

  const visible = movies.slice(0, 3)

  return (
    <div className={styles.stack}>
      {/* Render back-to-front so the top card is last (highest DOM order) */}
      {([...visible].reverse() as EnrichedMovie[]).map((movie, revIdx) => {
        const stackIndex = (visible.length - 1 - revIdx) as StackIndex
        return (
          <MovieCard
            key={movie.id}
            movie={movie}
            active={stackIndex === 0}
            stackIndex={stackIndex}
            onSwipe={onSwipe}
          />
        )
      })}
    </div>
  )
}
