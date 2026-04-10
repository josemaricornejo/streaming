/**
 * lib/supabase/client.ts
 * Cliente Supabase para uso en COMPONENTES DEL CLIENTE (browser)
 *
 * Usa la clave `anon` + RLS para control de acceso.
 * Importar con: import { createBrowserClient } from '@/lib/supabase/client'
 */

import { createBrowserClient as _createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/supabase'

export function createBrowserClient() {
  return _createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
