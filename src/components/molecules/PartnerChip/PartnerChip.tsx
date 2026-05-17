import { cn } from '@/utils/cn'
import styles from './PartnerChip.module.css'

export interface PartnerChipProps {
  username: string
  avatarUrl?: string | null
  isOnline?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export default function PartnerChip({
  username,
  avatarUrl,
  isOnline = false,
  size = 'sm',
  className,
}: PartnerChipProps) {
  const initials = username.slice(0, 2).toUpperCase()

  return (
    <div className={cn(styles.chip, styles[size], className)}>
      <div className={styles.avatarWrap}>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={username}
            className={styles.avatar}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">{initials}</span>
        )}
        {isOnline && (
          <span className={styles.onlineDot} title="Online" aria-label="Online" />
        )}
      </div>
      <span className={styles.name}>{username}</span>
    </div>
  )
}
