/**
 * src/env.ts
 * Validación de variables de entorno con Zod.
 * Si alguna variable crítica falta o tiene un formato incorrecto,
 * la app FALLA en arranque con un mensaje descriptivo — nunca en producción silenciosamente.
 *
 * USO:  import { env } from '@/env'
 *       env.NEXT_PUBLIC_SUPABASE_URL  ← tipado y validado
 */

import { z } from 'zod'

// ---------------------------------------------------------------------------
// Esquema del servidor (NUNCA exponer al cliente)
// ---------------------------------------------------------------------------
const serverSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),

  // Supabase — credenciales privadas (service role, solo servidor)
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, 'Falta SUPABASE_SERVICE_ROLE_KEY'),

  // YouTube Data API v3
  YOUTUBE_API_KEY: z
    .string()
    .min(1, 'Falta YOUTUBE_API_KEY'),

  // Resend — email transaccional (aprobaciones, rechazos, bienvenida)
  RESEND_API_KEY: z
    .string()
    .min(1, 'Falta RESEND_API_KEY'),

  // Email remitente verificado en Resend
  RESEND_FROM_EMAIL: z
    .string()
    .email('RESEND_FROM_EMAIL debe ser un email válido')
    .default('noreply@ai-cinema.app'),
})

// ---------------------------------------------------------------------------
// Esquema del cliente (NEXT_PUBLIC_* → expuestos al navegador)
// ---------------------------------------------------------------------------
const clientSchema = z.object({
  // Supabase — credenciales públicas (anon key)
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url('NEXT_PUBLIC_SUPABASE_URL debe ser una URL válida'),

  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, 'Falta NEXT_PUBLIC_SUPABASE_ANON_KEY'),

  // URL base de la app (sin trailing slash)
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url('NEXT_PUBLIC_APP_URL debe ser una URL válida')
    .default('http://localhost:3000'),

  // PostHog — analítica de producto (opcional en dev)
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z
    .string()
    .url()
    .optional()
    .default('https://eu.posthog.com'),
})

// ---------------------------------------------------------------------------
// Validación y exportación
// ---------------------------------------------------------------------------

/**
 * Valida las variables de entorno del SERVIDOR.
 * Solo se ejecuta en Node.js (no en el navegador).
 */
function parseServerEnv() {
  // En el cliente (browser), no intentamos leer variables de servidor
  if (typeof window !== 'undefined') {
    return {} as z.infer<typeof serverSchema>
  }

  const parsed = serverSchema.safeParse(process.env)

  if (!parsed.success) {
    console.error(
      '❌ Variables de entorno del servidor inválidas:',
      parsed.error.flatten().fieldErrors,
    )
    throw new Error('Variables de entorno del servidor inválidas. Revisa tu .env.local')
  }

  return parsed.data
}

/**
 * Valida las variables de entorno del CLIENTE (NEXT_PUBLIC_*).
 * Se ejecuta tanto en el servidor como en el navegador.
 */
function parseClientEnv() {
  const parsed = clientSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  })

  if (!parsed.success) {
    console.error(
      '❌ Variables de entorno del cliente inválidas:',
      parsed.error.flatten().fieldErrors,
    )
    throw new Error('Variables de entorno del cliente inválidas. Revisa tu .env.local')
  }

  return parsed.data
}

// ---------------------------------------------------------------------------
// Objeto `env` combinado y exportado
// ---------------------------------------------------------------------------
export const env = {
  ...parseServerEnv(),
  ...parseClientEnv(),
} as z.infer<typeof serverSchema> & z.infer<typeof clientSchema>

// Exporta los tipos inferidos para uso en el proyecto
export type ServerEnv = z.infer<typeof serverSchema>
export type ClientEnv = z.infer<typeof clientSchema>
export type Env = ServerEnv & ClientEnv
