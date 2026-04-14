"use server"

import { createServerClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function updateProfileAction(formData: FormData) {
  const supabase = createServerClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (!user || authError) {
    return { error: "No autenticado" }
  }

  const display_name   = formData.get("display_name")   as string | null
  const bio            = formData.get("bio")             as string | null
  const website_url    = formData.get("website_url")     as string | null
  const twitter_url    = formData.get("twitter_url")     as string | null
  const instagram_url  = formData.get("instagram_url")   as string | null
  const youtube_url    = formData.get("youtube_url")     as string | null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from("profiles")
    .update({
      display_name:  display_name  || null,
      bio:           bio           || null,
      website_url:   website_url   || null,
      twitter_url:   twitter_url   || null,
      instagram_url: instagram_url || null,
      youtube_url:   youtube_url   || null,
      updated_at:    new Date().toISOString(),
    })
    .eq("id", user.id)

  if (error) return { error: error.message }

  revalidatePath("/settings")
  return { success: true }
}

export async function changePasswordAction(formData: FormData) {
  const supabase     = createServerClient()
  const newPassword  = formData.get("new_password")     as string
  const confirmPass  = formData.get("confirm_password") as string

  if (newPassword !== confirmPass) {
    return { error: "Las contraseñas no coinciden" }
  }

  if (newPassword.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres" }
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword })

  if (error) return { error: error.message }

  return { success: true }
}

export async function deleteAccountAction() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "No autenticado" }

  // Cerramos sesión primero; el borrado definitivo se haría con service role
  await supabase.auth.signOut()
  return { success: true }
}
