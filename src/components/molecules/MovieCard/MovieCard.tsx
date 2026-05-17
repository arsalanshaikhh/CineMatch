import { useRef } from 'react'
import { useSpring, animated } from '@react-spring/web'
import { useDrag } from '@use-gesture/react'
import type { EnrichedMovie } from '@/types/tmdb'
import { getPosterUrl } from '@/utils/image'
import { formatYear, formatRating } from '@/utils/formatters'
import { tokens } from '@/tokens/tokens'
import ProviderBadge from '../ProviderBadge'
import styles from './MovieCard.module.css'

export interface MovieCardProps {
  movie: EnrichedMovie
  active: boolean
  stackIndex: 0 | 1 | 2
  onSwipe: (movieId: number, liked: boolean) => void
}

const SWIPE_THRESHOLD = 90
const STACK_SCALE = [1, 0.94, 0.88] as const
const STACK_Y     = [0, 14, 28]     as const

export default function MovieCard({ movie, active, stackIndex, onSwipe }: MovieCardProps) {
  const swipedRef = useRef(false)

  const [{ x, y, rotate, scale, opacity }, api] = useSpring<{
    x: number; y: number; rotate: number; scale: number; opacity: number
  }>(() => ({
    x: 0,
    y: STACK_Y[stackIndex] as number,
    rotate: 0,
    scale: STACK_SCALE[stackIndex] as number,
    opacity: 1,
    config: tokens.spring.swipe,
  }))

  const bind = useDrag(
    ({ active: dragging, movement: [mx, my], velocity: [vx], last }) => {
      if (!active || swipedRef.current) return

      if (dragging) {
        api.start({
          x: mx,
          y: STACK_Y[stackIndex] + my * 0.15,
          rotate: mx / 22,
          scale: 1.02,
          immediate: true,
        })
      }

      if (last) {
        const fast = Math.abs(vx) > 0.45
        const far  = Math.abs(mx) > SWIPE_THRESHOLD
        if (fast || far) {
          swipedRef.current = true
          const dir = mx > 0 ? 1 : -1
          api.start({
            x: dir * (window.innerWidth + 200),
            y: STACK_Y[stackIndex],
            rotate: dir * 28,
            opacity: 0,
            config: tokens.spring.swipe,
          })
          // slight delay so card finishes flying off
          setTimeout(() => onSwipe(movie.id, dir === 1), 320)
        } else {
          api.start({
            x: 0,
            y: STACK_Y[stackIndex],
            rotate: 0,
            scale: STACK_SCALE[stackIndex],
            opacity: 1,
            config: tokens.spring.bounce,
          })
        }
      }
    },
    { filterTaps: true, pointer: { touch: true } }
  )

  // Opacity of LIKE / NOPE stamp driven by drag distance
  const likeOpacity  = x.to((v) => Math.max(0, Math.min(1, v  / SWIPE_THRESHOLD)))
  const nopeOpacity  = x.to((v) => Math.max(0, Math.min(1, -v / SWIPE_THRESHOLD)))

  const genres = movie.genres?.slice(0, 3) ?? []

  return (
    <animated.div
      {...(active ? bind() : {})}
      className={styles.card}
      style={{ x, y, rotate, scale, opacity, zIndex: 10 - stackIndex, touchAction: 'none' }}
      aria-label={`${movie.title}, ${formatYear(movie.release_date)}`}
    >
      {/* Poster */}
      <div className={styles.poster}>
        <img
          src={getPosterUrl(movie.poster_path)}
          alt={movie.title}
          className={styles.img}
          loading={stackIndex === 0 ? 'eager' : 'lazy'}
          decoding="async"
          onError={(e) => { (e.target as HTMLImageElement).src = '/no-poster.png' }}
        />
        <div className={styles.overlay} aria-hidden="true" />

        {/* LIKE stamp */}
        <animated.div
          className={`${styles.stamp} ${styles.like}`}
          style={{ opacity: likeOpacity }}
          aria-hidden="true"
        >
          LIKE
        </animated.div>

        {/* NOPE stamp */}
        <animated.div
          className={`${styles.stamp} ${styles.nope}`}
          style={{ opacity: nopeOpacity }}
          aria-hidden="true"
        >
          NOPE
        </animated.div>
      </div>

      {/* Info panel */}
      <div className={styles.info}>
        <div className={styles.topRow}>
          <span className={styles.year}>{formatYear(movie.release_date)}</span>
          <span className={styles.rating}>
            ★ {formatRating(movie.vote_average)}
          </span>
        </div>
        <h2 className={styles.title}>{movie.title}</h2>

        {genres.length > 0 && (
          <div className={styles.genres}>
            {genres.map((g) => (
              <span key={g.id} className={styles.genreTag}>{g.name}</span>
            ))}
          </div>
        )}

        <ProviderBadge providers={movie.providers} size="sm" />
      </div>
    </animated.div>
  )
}
