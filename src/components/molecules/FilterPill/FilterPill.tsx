import { cn } from '@/utils/cn'
import styles from './FilterPill.module.css'

export interface FilterPillProps {
  label: string
  selected: boolean
  onClick: () => void
  emoji?: string
  disabled?: boolean
  className?: string
}

export default function FilterPill({
  label,
  selected,
  onClick,
  emoji,
  disabled = false,
  className,
}: FilterPillProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      className={cn(styles.pill, selected && styles.selected, disabled && styles.disabled, className)}
      onClick={onClick}
      disabled={disabled}
    >
      {emoji && <span className={styles.emoji} aria-hidden="true">{emoji}</span>}
      {label}
    </button>
  )
}
