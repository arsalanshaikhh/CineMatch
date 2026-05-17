import type { TMDBGenre } from '@/types/tmdb'
import type { MoodKey } from '@/types/app'
import { MOOD_GENRES, MOOD_EMOJIS, STREAMING_PROVIDERS } from '@/lib/tmdb'
import FilterPill from '@/components/molecules/FilterPill'
import Skeleton from '@/components/atoms/Skeleton'
import styles from './FilterPanel.module.css'

export interface FilterPanelProps {
  genres: TMDBGenre[]
  loadingGenres: boolean
  selectedGenres: number[]
  selectedMoods: MoodKey[]
  selectedProviders: number[]
  onToggleGenre: (id: number) => void
  onToggleMood: (mood: MoodKey) => void
  onToggleProvider: (id: number) => void
}

const MOODS = Object.keys(MOOD_GENRES) as MoodKey[]

export default function FilterPanel({
  genres,
  loadingGenres,
  selectedGenres,
  selectedMoods,
  selectedProviders,
  onToggleGenre,
  onToggleMood,
  onToggleProvider,
}: FilterPanelProps) {
  return (
    <div className={styles.panel}>
      {/* Mood section */}
      <section className={styles.section} aria-labelledby="mood-heading">
        <h2 id="mood-heading" className={styles.sectionHeading}>Mood</h2>
        <div className={styles.pillGrid} role="group" aria-label="Select mood">
          {MOODS.map((mood) => (
            <FilterPill
              key={mood}
              label={mood}
              emoji={MOOD_EMOJIS[mood]}
              selected={selectedMoods.includes(mood)}
              onClick={() => onToggleMood(mood)}
            />
          ))}
        </div>
      </section>

      {/* Genre section */}
      <section className={styles.section} aria-labelledby="genre-heading">
        <h2 id="genre-heading" className={styles.sectionHeading}>Genres</h2>
        {loadingGenres ? (
          <div className={styles.skeletonRow}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} width={`${60 + (i % 3) * 20}px`} height={32} borderRadius="var(--radius-full)" />
            ))}
          </div>
        ) : (
          <div className={styles.pillGrid} role="group" aria-label="Select genres">
            {genres.map((g) => (
              <FilterPill
                key={g.id}
                label={g.name}
                selected={selectedGenres.includes(g.id)}
                onClick={() => onToggleGenre(g.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Streaming section */}
      <section className={styles.section} aria-labelledby="streaming-heading">
        <h2 id="streaming-heading" className={styles.sectionHeading}>Streaming on</h2>
        <div className={styles.pillGrid} role="group" aria-label="Select streaming platforms">
          {STREAMING_PROVIDERS.map((p) => (
            <FilterPill
              key={p.id}
              label={p.name}
              selected={selectedProviders.includes(p.id)}
              onClick={() => onToggleProvider(p.id)}
            />
          ))}
        </div>
        <p className={styles.hint}>Leave empty to include all platforms</p>
      </section>
    </div>
  )
}
