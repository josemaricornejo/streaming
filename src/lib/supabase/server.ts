/**
 * lib/supabase/server.ts
 * Cliente Supabase para uso en SERVER COMPONENTS y API ROUTES
 *
 * Utiliza cookies para mantener la sesión del usuario en el servidor.
 * Importar con: import { createServerClient } from '@/lib/supabase/server'
 */

import { createServerClient as _createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/supabase'

export function createServerClient() {
  const cookieStore = cookies()

  return _createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // En un Server Component (read-only) no se puede escribir cookies.
            // Middleware se encarga de refrescar la sesión.
          }
        },
      },
    },
  )
}

/**
 * Cliente con Service Role (bypasea RLS)
 * SOLO para operaciones de administración en servidor.
 * NUNCA en el cliente.
 */
export function createAdminClient() {
  return _createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    },
  )
}
