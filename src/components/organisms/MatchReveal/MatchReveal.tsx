import { useEffect, useRef } from 'react'
import type { TMDBMovie } from '@/types/tmdb'
import { getPosterUrl, getBackdropUrl } from '@/utils/image'
import { formatYear } from '@/utils/formatters'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import styles from './MatchReveal.module.css'

export interface MatchRevealProps {
  movie: TMDBMovie
  partnerName?: string
  onDismiss: () => void
  onViewDetails?: () => void
}

const PARTICLE_COLORS = ['#e5385a', '#ff9f43', '#27c97e', '#4da6ff', '#9b59b6', '#ffd700', '#ff4d6d']

export default function MatchReveal({ movie, partnerName, onDismiss, onViewDetails }: MatchRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    containerRef.current?.focus()
    // Lock body scroll while overlay is open
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const particles = Array.from({ length: 24 }, (_, i) => ({
    key: i,
    left: `${Math.random() * 100}%`,
    delay: `${(Math.random() * 0.8).toFixed(2)}s`,
    color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    size: `${6 + Math.floor(Math.random() * 8)}px`,
    duration: `${1.6 + Math.random() * 1.2}s`,
  }))

  return (
    <div
      ref={containerRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="It's a Match!"
      tabIndex={-1}
    >
      {/* Blurred backdrop */}
      <div
        className={styles.backdrop}
        style={{ backgroundImage: `url(${getBackdropUrl(movie.backdrop_path ?? movie.poster_path)})` }}
        aria-hidden="true"
      />
      <div className={styles.backdropDim} aria-hidden="true" />

      {/* Confetti */}
      <div className={styles.confettiContainer} aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.key}
            className={styles.particle}
            style={{
              left: p.left,
              background: p.color,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.hearts} aria-hidden="true">♥ ♥ ♥</div>

        <h1 className={`${styles.matchTitle} display`}>
          It&rsquo;s a Match!
        </h1>

        {partnerName && (
          <p className={styles.partnerLine}>
            You and <strong>{partnerName}</strong> both loved this
          </p>
        )}

        <img
          src={getPosterUrl(movie.poster_path)}
          alt={movie.title}
          className={styles.poster}
          fetchPriority="high"
          decoding="async"
        />

        <div className={styles.movieInfo}>
          <h2 className={styles.movieTitle}>{movie.title}</h2>
          <span className={styles.movieYear}>{formatYear(movie.release_date)}</span>
        </div>

        <div className={styles.actions}>
          <Button onClick={onDismiss} size="md">
            Keep Swiping
          </Button>
          {onViewDetails && (
            <Button variant="secondary" size="md" onClick={onViewDetails} icon={<Icon name="info" size={16} />}>
              View Details
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
