import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@/components/atoms/Icon'
import SwipeStack from '@/components/organisms/SwipeStack'
import MatchReveal from '@/components/organisms/MatchReveal'
import { useSessionStore } from '@/store/sessionStore'
import { useMovies } from './useMovies'
import { useSwipe } from './useSwipe'
import { useMatch } from './useMatch'
import type { EnrichedMovie } from '@/types/tmdb'
import styles from './SwipePage.module.css'

interface SwipePageProps {
  userId: string
  coupleId: string
  partnerName?: string
}

export default function SwipePage({ userId, coupleId, partnerName }: SwipePageProps) {
  const navigate = useNavigate()
  const filters = useSessionStore(s => s.filters)

  const { queue, isLoading, isExhausted, removeFromQueue, addToQueueFront } = useMovies(filters, coupleId)
  const { swipe } = useSwipe({ userId, coupleId, removeFromQueue, addToQueueFront })
  const { matchedMovie, dismissMatch } = useMatch(coupleId)

  // SwipeStack calls onSwipe(movieId, liked) — look up the full movie to pass to useSwipe
  const handleSwipe = useCallback((movieId: number, liked: boolean) => {
    const movie = queue.find((m: EnrichedMovie) => m.id === movieId)
    if (movie) swipe(movie, liked)
  }, [queue, swipe])

  const topMovie = queue[0] ?? null

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={`${styles.logoMark} display`}>CineMatch</span>
        <div className={styles.headerActions}>
          <button
            className={styles.iconBtn}
            aria-label="Filters"
            onClick={() => navigate('/filter')}
          >
            <Icon name="filter" size={18} />
          </button>
          <button
            className={styles.iconBtn}
            aria-label="Sign out"
            onClick={() => navigate('/auth')}
          >
            <Icon name="power" size={18} />
          </button>
        </div>
      </header>

      <div className={styles.stackWrap}>
        <SwipeStack
          movies={queue}
          loading={isLoading}
          exhausted={isExhausted}
          onSwipe={handleSwipe}
        />
      </div>

      <div className={styles.actions} aria-label="Swipe actions">
        <button
          className={`${styles.actionBtn} ${styles.passBtn}`}
          aria-label="Pass"
          disabled={!topMovie}
          onClick={() => topMovie && swipe(topMovie, false)}
        >
          <Icon name="x" size={24} />
        </button>

        <button
          className={`${styles.actionBtn} ${styles.likeBtn}`}
          aria-label="Like"
          disabled={!topMovie}
          onClick={() => topMovie && swipe(topMovie, true)}
        >
          <Icon name="heart" size={28} />
        </button>

        <button
          className={`${styles.actionBtn} ${styles.superBtn}`}
          aria-label="Super like"
          disabled={!topMovie}
          onClick={() => topMovie && swipe(topMovie, true)}
        >
          <Icon name="star" size={22} />
        </button>
      </div>

      {matchedMovie && (
        <MatchReveal
          movie={matchedMovie}
          partnerName={partnerName}
          onDismiss={dismissMatch}
        />
      )}
    </div>
  )
}
