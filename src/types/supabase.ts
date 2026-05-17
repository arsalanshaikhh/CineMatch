// Row-level interfaces for use in app code
export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  couple_id: string | null
  created_at: string
}

export interface Couple {
  id: string
  user_a: string
  user_b: string | null
  invite_code: string
  status: 'pending' | 'active'
  created_at: string
}

export interface Swipe {
  id: string
  user_id: string
  couple_id: string
  tmdb_movie_id: number
  liked: boolean
  swiped_at: string
}

export interface Match {
  id: string
  couple_id: string
  tmdb_movie_id: number
  matched_at: string
}

// Supabase typed client schema — uses inline object types to satisfy GenericTable constraints
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          avatar_url: string | null
          couple_id: string | null
          created_at: string
        }
        Insert: {
          id: string
          username: string
          avatar_url?: string | null
          couple_id?: string | null
        }
        Update: {
          username?: string
          avatar_url?: string | null
          couple_id?: string | null
        }
        Relationships: []
      }
      couples: {
        Row: {
          id: string
          user_a: string
          user_b: string | null
          invite_code: string
          status: 'pending' | 'active'
          created_at: string
        }
        Insert: {
          user_a: string
          invite_code: string
          user_b?: string | null
          status?: 'pending' | 'active'
        }
        Update: {
          user_b?: string | null
          status?: 'pending' | 'active'
          invite_code?: string
        }
        Relationships: []
      }
      swipes: {
        Row: {
          id: string
          user_id: string
          couple_id: string
          tmdb_movie_id: number
          liked: boolean
          swiped_at: string
        }
        Insert: {
          user_id: string
          couple_id: string
          tmdb_movie_id: number
          liked: boolean
        }
        Update: Record<string, never>
        Relationships: []
      }
      matches: {
        Row: {
          id: string
          couple_id: string
          tmdb_movie_id: number
          matched_at: string
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
