import { Metadata } from "next"
import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { ProfileSettingsForm } from "@/modules/auth/components/profile-settings-form"
import { ChangePasswordForm }  from "@/modules/auth/components/change-password-form"
import { DangerZone }          from "@/modules/auth/components/danger-zone"
import { MfaSetup }            from "@/modules/auth/components/mfa-setup"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: "Ajustes de cuenta | AI Cinema",
  description: "Gestiona tu perfil, contraseña y preferencias en AI Cinema.",
}

export default async function SettingsPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/settings")

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase as any)
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile) redirect("/login")

  // Cargar factores MFA existentes solo para admins (ahorra 1 query para otros roles)
  const isAdmin = profile.role === "admin"
  let enrolledFactors: { id: string; friendly_name?: string | null; status: string }[] = []
  if (isAdmin) {
    const { data: factorsData } = await supabase.auth.mfa.listFactors()
    enrolledFactors = factorsData?.totp ?? []
  }

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ajustes de cuenta</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Gestiona tu información pública, contraseña y preferencias.
        </p>
      </div>

      {/* Sección 1: Perfil público */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">Perfil público</h2>
          <p className="text-xs text-zinc-500">
            Esta información aparece en tu página de creador en{" "}
            <span className="text-primary">/creator/{profile.username}</span>
          </p>
        </div>
        <ProfileSettingsForm profile={profile} />
      </section>

      <Separator className="bg-zinc-800" />

      {/* Sección 2: Seguridad — 2FA (solo admins) + Cambio de contraseña */}
      <section className="space-y-6">
        <div>
          <h2 className="text-base font-semibold">Seguridad</h2>
          <p className="text-xs text-zinc-500">
            Mantén tu cuenta protegida con contraseña segura y doble factor de autenticación.
          </p>
        </div>

        {isAdmin && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-zinc-300">Autenticación de dos factores (2FA)</h3>
            <p className="text-xs text-zinc-500">
              Como cuenta de administrador, el 2FA es obligatorio para proteger el panel de control.
            </p>
            <MfaSetup enrolledFactors={enrolledFactors} />
          </div>
        )}

        {isAdmin && <Separator className="bg-zinc-800/60" />}

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-zinc-300">Contraseña</h3>
          <ChangePasswordForm />
        </div>
      </section>

      <Separator className="bg-zinc-800" />

      {/* Sección 3: Zona de peligro */}
      <section>
        <DangerZone />
      </section>
    </main>
  )
}

