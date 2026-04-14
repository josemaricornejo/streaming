/**
 * src/types/supabase.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole   = 'viewer' | 'creator' | 'admin'
export type WorkStatus = 'pending' | 'approved' | 'rejected'
export type BulkImportStatus = 'pending' | 'processing' | 'completed' | 'failed'
export type AiToolCategory = 'video' | 'image' | 'audio' | 'editing' | 'upscale' | 'other'

export interface AiStack {
  video_models?:      string[]
  image_models?:      string[]
  audio_models?:      string[]
  other_tools?:       string[]
  prompt_highlights?: string[]
}

export interface ProductionMetadata {
  director_statement?:  string
  production_notes?:    string
  festival_selections?: string[]
  awards?:              string[]
  content_warnings?:    string[]
  language?:            string
  subtitles?:           string[]
  aspect_ratio?:        string
  color_grade?:         string
  render_time_hours?:   number
}

export interface Profile {
  id:            string
  username:      string
  display_name:  string | null
  avatar_url:    string | null
  bio:           string | null
  role:          UserRole
  website_url:   string | null
  instagram_url: string | null
  twitter_url:   string | null
  youtube_url:   string | null
  created_at:    string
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
  duration:            number | null
  youtube_url:         string | null
  status:              WorkStatus
  rejection_reason:    string | null
  submitted_at:        string
  approved_at:         string | null
  rejected_at:         string | null
  creator_id:          string
  category_id:         string | null
  ai_stack:            AiStack | null
  tags:                string[]
  production_metadata: ProductionMetadata | null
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
  rating:          number
  comment_text:    string | null
  spoiler_flag:    boolean
  technical_score: number | null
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

export interface BulkImportJob {
  id:              string
  status:          BulkImportStatus
  total_urls:      number
  processed_urls:  number
  created_count:   number
  failed_count:    number
  skipped_count:   number
  started_at:      string | null
  finished_at:     string | null
  last_error:      string | null
  created_by:      string | null
  created_at:      string
  updated_at:      string
}

export interface BulkImportJobItem {
  id:             string
  job_id:         string
  source_url:     string
  video_id:       string | null
  status:         string
  error_message:  string | null
  created_at:     string
}

export interface CatalogWork {
  id:                   string
  title:                string
  slug:                string
  description:          string | null
  embed_url:            string
  embed_provider:       'youtube' | 'vimeo'
  video_id:             string | null
  thumbnail_url:        string | null
  duration_secs:        number | null
  duration:             number | null
  youtube_url:          string | null
  tags:                 string[]
  ai_stack:             AiStack | any
  rating_count:         number
  rating_sum:           number
  rating_bayesian:      number
  rating_avg:           number | null
  is_staff_pick:        boolean
  release_year:         number | null
  approved_at:          string | null
  created_at:           string
  creator_id:           string
  creator_username:     string
  creator_display_name: string | null
  creator_avatar_url:   string | null
  category_id:          string | null
  category_name:        string | null
  category_slug:        string | null
}

export interface WorkDetail extends Work {
  rating_avg:           number | null
  creator_username:     string
  creator_display_name: string | null
  creator_avatar_url:   string | null
  creator_bio:          string | null
  category_name:        string | null
  category_slug:        string | null
}

/**
 * Los tipos de base de datos se exportan como any de forma temporal 
 * para resolver una colapso global del compilador de TypeScript 
 * causado por la inferencia de Relationships en tipos manuales.
 * Se recomienda regenerar este archivo con `npm run db:types` 
 * en un entorno con Docker disponible.
 */
export type Database = any
