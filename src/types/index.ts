/**
 * Types globales de la aplicación
 *
 * Aquí van SOLO los tipos compartidos entre múltiples módulos.
 * Los tipos específicos de cada módulo viven en modules/<modulo>/types/
 *
 * Ejemplos de tipos globales:
 * - PaginatedResponse<T>
 * - ApiError
 * - UserRole
 * - SupabaseUser
 */

// ─── Roles del sistema ──────────────────────────────────────────────────────

export type UserRole = 'viewer' | 'creator' | 'admin'

// ─── Paginación genérica ────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  pageSize: number
  totalPages: number
}

// ─── Respuesta estándar de API ──────────────────────────────────────────────

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string; details?: Record<string, string[]> }

// ─── Estado de una obra ─────────────────────────────────────────────────────

export type WorkStatus = 'pending' | 'approved' | 'rejected'
