import { cn } from '@/utils/cn'
import styles from './Skeleton.module.css'

export interface SkeletonProps {
  width?: string | number
  height?: string | number
  borderRadius?: string
  animate?: boolean
  className?: string
}

export default function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 'var(--radius-sm)',
  animate = true,
  className,
}: SkeletonProps) {
  return (
    <span
      className={cn(styles.skeleton, animate && styles.animate, className)}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        borderRadius,
      }}
      aria-hidden="true"
    />
  )
}
