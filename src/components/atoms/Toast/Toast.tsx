import { cn } from '@/utils/cn'
import type { ToastItem } from '@/types/app'
import Icon from '@/components/atoms/Icon'
import styles from './Toast.module.css'

interface ToastProps extends ToastItem {
  onDismiss: (id: number) => void
}

const ICON_MAP = {
  error:   'x',
  success: 'check',
  info:    'info',
  warning: 'info',
} as const

export default function Toast({ id, message, type, onDismiss }: ToastProps) {
  return (
    <div
      className={cn(styles.toast, styles[type])}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <Icon name={ICON_MAP[type]} size={16} />
      <span className={styles.message}>{message}</span>
      <button
        className={styles.dismiss}
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
      >
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}
