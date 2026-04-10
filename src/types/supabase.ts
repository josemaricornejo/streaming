/**
 * src/types/supabase.ts
 * Tipos TypeScript del esquema de base de datos — AI Cinema App
 *
 * IMPORTANTE: Este archivo se puede regenerar automáticamente con:
 *   npm run db:types
 * (requiere el stack local corriendo: npm run db:start)
 *
 * Los tipos de esta versión están escritos a mano para coincidir con
 * las migrations 0.4 + 0.5. Se reemplazarán por los auto-generados
 * en cuanto el stack local esté disponible.
 */

// ─── Enums ──────────────────────────────────────────────────────────────────

export type UserRole   = 'viewer' | 'creator' | 'admin'
export type WorkStatus = 'pending' | 'approved' | 'rejected'
export type AiToolCategory = 'video' | 'image' | 'audio' | 'editing' | 'upscale' | 'other'

// ─── JSONB: AiStack ──────────────────────────────────────────────────────────

/** Estructura esperada del campo `works.ai_stack` */
export interface AiStack {
  video_models?:      string[]  // ["Sora", "Runway"]
  image_models?:      string[]  // ["Midjourney", "FLUX"]
  audio_models?:      string[]  // ["ElevenLabs", "Suno"]
  other_tools?:       string[]  // ["DaVinci Resolve", "Magnific"]
  prompt_highlights?: string[]  // Fragmentos de prompts destacados
}

// ─── JSONB: ProductionMetadata ───────────────────────────────────────────────

/** Estructura esperada del campo `works.production_metadata` */
export interface ProductionMetadata {
  director_statement?:  string    // Declaración artística del director
  production_notes?:    string    // Notas técnicas del proceso
  festival_selections?: string[]  // ["AIFF 2024", "Cannes XR"]
  awards?:              string[]  // ["Best Sci-Fi Short - AIFF 2024"]
  content_warnings?:    string[]  // ["violence", "flashing_lights"]
  language?:            string    // "es", "en"
  subtitles?:           string[]  // ["en", "fr"]
  aspect_ratio?:        string    // "2.39:1", "16:9"
  color_grade?:         string    // "Rec.709", "DCI-P3"
  render_time_hours?:   number    // Horas de renderizado estimadas
}

// ─── Tablas ──────────────────────────────────────────────────────────────────

export interface Profile {
  id:            string         // uuid — vinculado a auth.users
  username:      string
  display_name:  string | null
  avatar_url:    string | null
  bio:           string | null
  role:          UserRole
  website_url:   string | null
  instagram_url: string | null
  twitter_url:   string | null
  youtube_url:   string | null
  created_at:    string         // timestamptz ISO string
  updated_at:    string
}

export interface Category {
  id:          string
  name:        string
  slug:        string
  description: string | null
  cover_url:   string | null
  sort_order:  number
  created_at:  string
}

export interface Work {
  id:                  string
  title:               string
  slug:                string
  description:         string | null
  embed_url:           string
  embed_provider:      'youtube' | 'vimeo'
  video_id:            string | null
  thumbnail_url:       string | null
  duration_secs:       number | null
  status:              WorkStatus
  rejection_reason:    string | null
  submitted_at:        string
  approved_at:         string | null
  rejected_at:         string | null
  creator_id:          string
  category_id:         string | null
  ai_stack:            AiStack
  production_metadata: ProductionMetadata
  rating_count:        number
  rating_sum:          number
  rating_bayesian:     number
  is_staff_pick:       boolean
  release_year:        number | null
  deleted_at:          string | null
  created_at:          string
  updated_at:          string
}

export interface Review {
  id:              string
  work_id:         string
  user_id:         string
  rating:          number           // 1-5
  comment_text:    string | null
  spoiler_flag:    boolean
  technical_score: number | null    // 1-5
  created_at:      string
  updated_at:      string
}

export interface Watchlist {
  user_id:  string
  work_id:  string
  added_at: string
}

export interface AiTool {
  id:          string
  name:        string
  slug:        string
  category:    AiToolCategory
  description: string | null
  logo_url:    string | null
  website_url: string | null
  is_active:   boolean
  sort_order:  number
  created_at:  string
}

// ─── Vistas ──────────────────────────────────────────────────────────────────

/** Resultado de la vista `catalog_works` (catálogo público) */
export interface CatalogWork {
  id:                   string
  title:                string
  slug:                 string
  description:          string | null
  embed_url:            string
  embed_provider:       'youtube' | 'vimeo'
  video_id:             string | null
  thumbnail_url:        string | null
  duration_secs:        number | null
  ai_stack:             AiStack
  rating_count:         number
  rating_sum:           number
  rating_bayesian:      number
  rating_avg:           number | null
  is_staff_pick:        boolean
  release_year:         number | null
  approved_at:          string | null
  created_at:           string
  // Creador (join)
  creator_id:           string
  creator_username:     string
  creator_display_name: string | null
  creator_avatar_url:   string | null
  // Categoría (join)
  category_id:          string | null
  category_name:        string | null
  category_slug:        string | null
}

/** Resultado de la vista `work_detail` (ficha completa) */
export interface WorkDetail extends Work {
  rating_avg:           number | null
  creator_username:     string
  creator_display_name: string | null
  creator_avatar_url:   string | null
  creator_bio:          string | null
  category_name:        string | null
  category_slug:        string | null
}

// ─── Tipo Database para @supabase/supabase-js ────────────────────────────────
// Este tipo permite que los clientes de Supabase tengan autocompletado
// y type-checking de nombres de tabla y columnas.

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row:    Profile
        Insert: Omit<Profile, 'created_at' | 'updated_at'> & { created_at?: string; updated_at?: string }
        Update: Partial<Omit<Profile, 'id'>>
      }
      categories: {
        Row:    Category
        Insert: Omit<Category, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<Category, 'id'>>
      }
      works: {
        Row:    Work
        Insert: Omit<Work, 'id' | 'submitted_at' | 'created_at' | 'updated_at' | 'rating_count' | 'rating_sum' | 'rating_bayesian'> & {
          id?: string; submitted_at?: string; created_at?: string; updated_at?: string
        }
        Update: Partial<Omit<Work, 'id'>>
      }
      reviews: {
        Row:    Review
        Insert: Omit<Review, 'id' | 'created_at' | 'updated_at'> & { id?: string; created_at?: string; updated_at?: string }
        Update: Partial<Omit<Review, 'id' | 'work_id' | 'user_id'>>
      }
      watchlist: {
        Row:    Watchlist
        Insert: Omit<Watchlist, 'added_at'> & { added_at?: string }
        Update: never
      }
      ai_tools: {
        Row:    AiTool
        Insert: Omit<AiTool, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<AiTool, 'id'>>
      }
    }
    Views: {
      catalog_works: {
        Row: CatalogWork
      }
      work_detail: {
        Row: WorkDetail
      }
    }
    Functions: {
      generate_slug: {
        Args:    { title: string }
        Returns: string
      }
      compute_bayesian_rating: {
        Args:    { p_rating_count: number; p_rating_sum: number }
        Returns: number
      }
      // RLS helpers
      get_my_role: {
        Args:    Record<string, never>
        Returns: UserRole | null
      }
      is_admin: {
        Args:    Record<string, never>
        Returns: boolean
      }
      is_creator_or_admin: {
        Args:    Record<string, never>
        Returns: boolean
      }
      promote_to_admin: {
        Args:    { target_user_id: string }
        Returns: undefined
      }
      set_user_role: {
        Args:    { target_user_id: string; new_role: UserRole }
        Returns: undefined
      }
    }
    Enums: {
      user_role:   UserRole
      work_status: WorkStatus
    }
  }
}
