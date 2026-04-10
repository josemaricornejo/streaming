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

  // ─── Rutas que solo admin puede ver ──────────────────────────────────────
  const isAdminRoute = ADMIN_ROUTES.some(r => pathname.startsWith(r))
  if (isAdminRoute) {
    if (!user) {
      // Sin sesión → login
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }
    // Con sesión → verificar rol en BD
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .single() as any

    if (profile?.role !== 'admin') {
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
