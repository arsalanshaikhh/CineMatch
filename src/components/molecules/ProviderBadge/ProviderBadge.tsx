import type { TMDBWatchProvider } from '@/types/tmdb'
import { getProviderLogoUrl } from '@/utils/image'
import { cn } from '@/utils/cn'
import styles from './ProviderBadge.module.css'

export interface ProviderBadgeProps {
  providers: TMDBWatchProvider[]
  maxVisible?: number
  size?: 'sm' | 'md'
  className?: string
}

export default function ProviderBadge({
  providers,
  maxVisible = 4,
  size = 'sm',
  className,
}: ProviderBadgeProps) {
  if (!providers.length) return null
  const visible = providers.slice(0, maxVisible)
  const overflow = providers.length - maxVisible

  return (
    <div
      className={cn(styles.row, styles[size], className)}
      aria-label={`Available on: ${providers.map(p => p.provider_name).join(', ')}`}
    >
      {visible.map((p) => (
        <img
          key={p.provider_id}
          src={getProviderLogoUrl(p.logo_path)}
          alt={p.provider_name}
          title={p.provider_name}
          className={styles.logo}
          loading="lazy"
          decoding="async"
        />
      ))}
      {overflow > 0 && (
        <span className={styles.overflow} aria-hidden="true">+{overflow}</span>
      )}
    </div>
  )
}
