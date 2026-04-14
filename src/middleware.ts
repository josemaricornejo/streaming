/**
 * src/middleware.ts
 * Middleware de Next.js — Protección de rutas por rol
 *
 * Se ejecuta en el Edge Runtime antes de cada request.
 * Responsabilidades:
 * 1. Refrescar el token de sesión de Supabase en cada request
 * 2. Proteger rutas privadas redirigiendo a /login si no hay sesión
 * 3. Proteger rutas de admin redirigiendo a /403 si el rol no es 'admin'
 * 4. Redirigir a home si un usuario ya autenticado visita /login o /register
 */

import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient }             from '@supabase/ssr'
import type { Database }                  from '@/types/supabase'

// ─── Definición de rutas por nivel de acceso ────────────────────────────────

/** Requieren sesión activa (cualquier rol) */
const PROTECTED_ROUTES = [
  '/profile',
  '/settings',
  '/watchlist',
]

/** Requerido rol 'creator' o superior (admin) */
const CREATOR_ROUTES = [
  '/studio',
]

/** Solo accesibles para el rol 'admin' */
const ADMIN_ROUTES = [
  '/admin',
]

/** Redirigen a home si el usuario ya tiene sesión */
const AUTH_ONLY_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
]

// ─── Middleware principal ────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Crear la respuesta base
  let response = NextResponse.next({ request })

  // Crear cliente Supabase con cookies (sin importar updateSession para reducir bundle)
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Refrescar sesión (SIEMPRE — no mover ni eliminar este await)
  const { data: { user } } = await supabase.auth.getUser()

  // ─── Rutas restringidas por Rol (Creator o Admin) ──────────────────────
  const isAdminRoute = ADMIN_ROUTES.some(r => pathname.startsWith(r))
  const isCreatorRoute = CREATOR_ROUTES.some(r => pathname.startsWith(r))

  if (isAdminRoute || isCreatorRoute) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    // Obtener rol (solo hacemos esta query a DB si están en ruta restringida)
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .single() as any

    const userRole = profile?.role || 'viewer' // Fallback seguro
    const roleLevel = {
      viewer: 1,
      creator: 2,
      admin: 3
    }

    // Ruta Admin: solo admins
    if (isAdminRoute && userRole !== 'admin') {
      const url = request.nextUrl.clone()
      url.pathname = '/403'
      return NextResponse.redirect(url)
    }

    // Ruta Admin: verificar nivel AAL2 (2FA completado)
    // Si el admin tiene TOTP configurado pero la sesión es solo AAL1 → redirigir a /auth/mfa
    if (isAdminRoute && userRole === 'admin') {
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      if (
        aalData &&
        aalData.nextLevel === 'aal2' &&
        aalData.nextLevel !== aalData.currentLevel
      ) {
        const url = request.nextUrl.clone()
        url.pathname = '/auth/mfa'
        url.searchParams.set('next', pathname)
        return NextResponse.redirect(url)
      }
    }

    // Ruta Creator: creators o admins
    if (isCreatorRoute && roleLevel[userRole as keyof typeof roleLevel] < roleLevel['creator']) {
      const url = request.nextUrl.clone()
      url.pathname = '/403'
      return NextResponse.redirect(url)
    }
  }

  // ─── Rutas protegidas (cualquier usuario autenticado) ────────────────────
  const isProtectedRoute = PROTECTED_ROUTES.some(r => pathname.startsWith(r))
  if (isProtectedRoute && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // ─── Rutas de auth (redirigir si ya tiene sesión) ────────────────────────
  const isAuthRoute = AUTH_ONLY_ROUTES.some(r => pathname.startsWith(r))
  if (isAuthRoute && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Ejecutar en todas las rutas EXCEPTO:
     * - _next/static  (assets estáticos de Next.js)
     * - _next/image   (optimización de imágenes)
     * - favicon.ico
     * - Archivos con extensión (*.png, *.jpg, *.svg, *.webp, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
