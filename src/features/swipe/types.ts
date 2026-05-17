export type SwipeAction = 'like' | 'pass'

export interface OptimisticSwipe {
  movieId: number
  liked: boolean
  status: 'pending' | 'confirmed' | 'failed'
  timestamp: number
}
