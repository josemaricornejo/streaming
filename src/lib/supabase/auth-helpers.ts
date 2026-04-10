/**
 * lib/supabase/auth-helpers.ts
 * Helpers de autenticación y autorización para uso en Server Components y API Routes.
 *
 * Encapsula las llamadas a las funciones RLS de la BD:
 *   - get_my_role()         → el rol actual del usuario
 *   - is_admin()            → true/false
 *   - set_user_role()       → cambiar rol (solo admin)
 *   - promote_to_admin()    → ascender a admin (solo admin)
 */

import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import type { UserRole } from '@/types/supabase'

// ─── Obtener el usuario autenticado actual ───────────────────────────────────

/**
 * Devuelve el usuario autenticado o null si no hay sesión.
 * NO lanza error — usar para rutas opcionales.
 */
export async function getUser() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/**
 * Devuelve el usuario autenticado o redirige a /login.
 * Usar en rutas protegidas (Fase 1).
 */
export async function requireUser() {
  const user = await getUser()
  if (!user) redirect('/login')
  return user
}

// ─── Obtener el perfil completo ──────────────────────────────────────────────

/**
 * Devuelve el perfil de Supabase del usuario autenticado.
 */
export async function getProfile() {
  const user = await getUser()
  if (!user) return null

  const supabase = createServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return profile
}

/**
 * Devuelve el perfil o redirige a /login.
 */
export async function requireProfile() {
  const profile = await getProfile()
  if (!profile) redirect('/login')
  return profile
}

// ─── Verificación de roles ──────────────────────────────────────────────────

/**
 * Devuelve el rol del usuario autenticado o null si no hay sesión.
 * Usa la función RLS `get_my_role()` de PostgreSQL.
 */
export async function getMyRole(): Promise<UserRole | null> {
  const user = await getUser()
  if (!user) return null

  const supabase = createServerClient()
  const { data } = await supabase.rpc('get_my_role')
  return data as UserRole | null
}

/**
 * Devuelve true si el usuario actual es admin.
 */
export async function isAdmin(): Promise<boolean> {
  const supabase = createServerClient()
  const { data } = await supabase.rpc('is_admin')
  return Boolean(data)
}

/**
 * Redirige a /403 si el usuario no es admin.
 */
export async function requireAdmin() {
  const admin = await isAdmin()
  if (!admin) redirect('/403')
}

/**
 * Redirige a /login o /403 según el estado de autenticación y rol requerido.
 */
export async function requireRole(role: UserRole) {
  const user = await getUser()
  if (!user) redirect('/login')

  const myRole = await getMyRole()

  const roleHierarchy: Record<UserRole, number> = {
    viewer:  1,
    creator: 2,
    admin:   3,
  }

  if (!myRole || roleHierarchy[myRole] < roleHierarchy[role]) {
    redirect('/403')
  }
}

// ─── Gestión de roles (solo admin) ──────────────────────────────────────────

/**
 * Cambia el rol de un usuario. Solo puede ser llamado por un admin.
 */
export async function setUserRole(targetUserId: string, newRole: UserRole) {
  const supabase = createServerClient()
  // @ts-expect-error - Bypassing TS error from manually written Database types
  const { error } = await supabase.rpc('set_user_role', {
    target_user_id: targetUserId,
    new_role: newRole,
  })
  if (error) throw new Error(error.message)
}

/**
 * Promueve un usuario al rol admin. Solo puede ser llamado por un admin.
 */
export async function promoteToAdmin(targetUserId: string) {
  const supabase = createServerClient()
  // @ts-expect-error - Bypassing TS error from manually written Database types
  const { error } = await supabase.rpc('promote_to_admin', {
    target_user_id: targetUserId,
  })
  if (error) throw new Error(error.message)
}
