import Skeleton from '@/components/atoms/Skeleton'
import styles from './MovieCardSkeleton.module.css'

interface MovieCardSkeletonProps {
  stackIndex?: 0 | 1 | 2
}

const STACK_SCALE = [1, 0.94, 0.88] as const
const STACK_Y     = [0, 14, 28]     as const

export default function MovieCardSkeleton({ stackIndex = 0 }: MovieCardSkeletonProps) {
  return (
    <div
      className={styles.card}
      style={{
        transform: `scale(${STACK_SCALE[stackIndex]}) translateY(${STACK_Y[stackIndex]}px)`,
        zIndex: 10 - stackIndex,
      }}
      aria-hidden="true"
    >
      <div className={styles.poster}>
        <Skeleton width="100%" height="100%" borderRadius="0" />
      </div>
      <div className={styles.info}>
        <div className={styles.row}>
          <Skeleton width={48} height={12} />
          <Skeleton width={36} height={12} />
        </div>
        <Skeleton width="80%" height={22} />
        <div className={styles.row}>
          <Skeleton width={64} height={20} borderRadius="999px" />
          <Skeleton width={56} height={20} borderRadius="999px" />
          <Skeleton width={48} height={20} borderRadius="999px" />
        </div>
        <div className={styles.row}>
          <Skeleton width={24} height={24} borderRadius="var(--radius-sm)" />
          <Skeleton width={24} height={24} borderRadius="var(--radius-sm)" />
          <Skeleton width={24} height={24} borderRadius="var(--radius-sm)" />
        </div>
      </div>
    </div>
  )
}
