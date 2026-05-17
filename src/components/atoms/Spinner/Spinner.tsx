import { cn } from '@/utils/cn'
import styles from './Spinner.module.css'

export interface SpinnerProps {
  size?: number
  color?: string
  label?: string
  className?: string
}

export default function Spinner({
  size = 24,
  color = 'var(--color-brand-base)',
  label = 'Loading',
  className,
}: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(styles.spinner, className)}
      style={{
        width: size,
        height: size,
        borderTopColor: color,
      }}
    />
  )
}
