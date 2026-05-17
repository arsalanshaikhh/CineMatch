import { useNavigate } from 'react-router-dom'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import FilterPanel from '@/components/organisms/FilterPanel'
import { useMovieFilters } from './useMovieFilters'
import { useSessionStore } from '@/store/sessionStore'
import styles from './FilterPage.module.css'

export default function FilterPage() {
  const navigate = useNavigate()
  const setFilters = useSessionStore(s => s.setFilters)

  const {
    genres, isLoadingGenres,
    selectedGenres, selectedMoods, selectedProviders, minRating,
    toggleGenre, toggleMood, toggleProvider,
    resetFilters, activeFiltersCount,
  } = useMovieFilters()

  const handleStart = () => {
    setFilters({ genres: selectedGenres, providers: selectedProviders, region: 'US', minRating })
    navigate('/swipe')
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h1 className={`${styles.heading} display`}>Pick Your Vibe</h1>
          <p className={styles.subheading}>Filter movies you both want to watch.</p>
        </div>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" fullWidth={false} onClick={resetFilters}>
            Reset
          </Button>
        )}
      </div>

      <div className={styles.content}>
        <FilterPanel
          genres={genres}
          loadingGenres={isLoadingGenres}
          selectedGenres={selectedGenres}
          selectedMoods={selectedMoods}
          selectedProviders={selectedProviders}
          onToggleGenre={toggleGenre}
          onToggleMood={toggleMood}
          onToggleProvider={toggleProvider}
        />
      </div>

      <div className={styles.footer}>
        <Button
          variant="secondary"
          size="md"
          fullWidth={false}
          icon={<Icon name="arrow-left" size={16} />}
          onClick={() => navigate('/pair')}
        >
          Back
        </Button>
        <Button
          icon={<Icon name="film" size={16} />}
          onClick={handleStart}
          style={{ flex: 1 }}
        >
          Start Swiping
        </Button>
      </div>
    </div>
  )
}
