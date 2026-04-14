import { Metadata } from "next"
import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { MfaChallengePage } from "@/modules/auth/components/mfa-challenge-form"

export const metadata: Metadata = {
  title: "Verificación 2FA | AI Cinema Admin",
  description: "Verifica tu identidad con el código de tu aplicación autenticadora.",
}

export default async function MfaPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Solo admins autenticados necesitan este paso
  if (!user) redirect("/login")

  // Cargar los factores TOTP del usuario
  const { data: factorsData } = await supabase.auth.mfa.listFactors()
  const totpFactors = factorsData?.totp?.filter(f => f.status === "verified") ?? []

  // Si no tiene factores, redirige al panel admin directamente
  if (!totpFactors.length) redirect("/admin")

  // Comprobar si ya tiene AAL2 (ya verificó 2FA en esta sesión)
  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aalData?.currentLevel === "aal2") redirect("/admin")

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <MfaChallengePage
          factors={totpFactors.map(f => ({ id: f.id, friendly_name: f.friendly_name }))}
        />
      </div>
    </div>
  )
}
