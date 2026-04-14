"use server"

import { createServerClient } from "@/lib/supabase/server"

/**
 * Inicia el proceso de enrolamiento MFA TOTP.
 * Devuelve el QR code en SVG y el secret para mostrar al admin.
 */
export async function enrollMfaAction() {
  const supabase = createServerClient()

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer:     "AI Cinema",
  })

  if (error) return { error: error.message }

  return {
    factorId: data.id,
    qrCode:   data.totp.qr_code,   // SVG data URI
    secret:   data.totp.secret,     // Para entrada manual
    uri:      data.totp.uri,
  }
}

/**
 * Verifica el código TOTP del admin y completa el enrolamiento.
 */
export async function verifyMfaEnrollAction(factorId: string, code: string) {
  const supabase = createServerClient()

  // 1. Crear el challenge
  const { data: challengeData, error: challengeError } =
    await supabase.auth.mfa.challenge({ factorId })

  if (challengeError) return { error: challengeError.message }

  // 2. Verificar el código contra el challenge
  const { error: verifyError } = await supabase.auth.mfa.verify({
    factorId,
    challengeId: challengeData.id,
    code,
  })

  if (verifyError) return { error: "Código incorrecto. Inténtalo de nuevo." }

  return { success: true }
}

/**
 * Elimina un factor MFA existente (unenroll).
 */
export async function unenrollMfaAction(factorId: string) {
  const supabase = createServerClient()
  const { error } = await supabase.auth.mfa.unenroll({ factorId })
  if (error) return { error: error.message }
  return { success: true }
}

/**
 * Lista los factores TOTP activos del usuario.
 */
export async function listMfaFactorsAction() {
  const supabase = createServerClient()
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error) return { error: error.message, factors: [] }
  return { factors: data.totp }
}

/**
 * Verifica el código TOTP durante el login (paso MFA post-password).
 */
export async function loginMfaChallengeAction(factorId: string, code: string) {
  const supabase = createServerClient()

  const { data: challengeData, error: challengeError } =
    await supabase.auth.mfa.challenge({ factorId })

  if (challengeError) return { error: challengeError.message }

  const { error: verifyError } = await supabase.auth.mfa.verify({
    factorId,
    challengeId: challengeData.id,
    code,
  })

  if (verifyError) return { error: "Código incorrecto o expirado." }

  return { success: true }
}
