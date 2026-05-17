import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import styles from './AppErrorFallback.module.css'

export interface AppErrorFallbackProps {
  error: Error
  resetErrorBoundary: () => void
  featureName?: string
}

export default function AppErrorFallback({ error, resetErrorBoundary, featureName }: AppErrorFallbackProps) {
  return (
    <div className={`${styles.page} grain`} role="alert">
      <div className={styles.content}>
        <div className={styles.iconWrap} aria-hidden="true">
          <Icon name="film" size={48} color="var(--color-text-tertiary)" />
        </div>

        <h1 className={`${styles.heading} display`}>
          Something went dark.
        </h1>

        <p className={styles.body}>
          {featureName
            ? `The ${featureName} screen hit a snag.`
            : 'An unexpected error occurred.'}
          {' '}Try reloading to continue watching.
        </p>

        {import.meta.env.DEV && (
          <details className={styles.details}>
            <summary>Error details</summary>
            <pre className={styles.errorText}>{error.message}</pre>
          </details>
        )}

        <div className={styles.actions}>
          <Button onClick={resetErrorBoundary} icon={<Icon name="refresh" size={16} />}>
            Try Again
          </Button>
          <Button
            variant="ghost"
            size="sm"
            fullWidth={false}
            icon={<Icon name="home" size={14} />}
            onClick={() => { window.location.href = '/' }}
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  )
}
