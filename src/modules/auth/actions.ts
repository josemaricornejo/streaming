"use server"

import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function loginWithEmailAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const redirectPath = formData.get("redirect") as string | null

  const supabase = createServerClient()
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: error.message }
  }

  redirect(redirectPath || "/")
}

export async function registerWithEmailAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  
  // En Next.js Vercel pasará host, en local usamos localhost
  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  const supabase = createServerClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Devolvemos success true para que la UI indique que debe revisar el email
  // (Si en local está auto-confirmar, igual no hace daño)
  return { success: true }
}

export async function loginWithGoogleAction() {
  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const supabase = createServerClient()
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Redirigimos al proveedor de OAuth de Google
  if (data?.url) {
    redirect(data.url)
  }
}

export async function logoutAction() {
  const supabase = createServerClient()
  await supabase.auth.signOut()
  redirect("/login")
}
