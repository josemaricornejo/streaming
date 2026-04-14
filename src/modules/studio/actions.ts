/* eslint-disable */
"use server"

import { revalidatePath } from "next/cache"
import { createServerClient } from "@/lib/supabase/server"
import { extractYouTubeId } from "@/lib/video-utils"

export interface WorkSubmitDTO {
  title: string
  description: string
  embed_url: string
  embed_provider: "youtube" | "vimeo"
  video_id: string
  thumbnail_url: string
  duration_secs: number
  category_id: string
  tags: string[]
  release_year: number
}

/**
 * Recibe un payload validado desde el formulario y lo inserta en Supabase.
 * El estado de la obra será 'pending' por defecto en la BD.
 */
export async function submitWork(data: WorkSubmitDTO): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "Debes iniciar sesión para subir una obra." }
    }

    // 1. Obtener el rol del usuario para decidir el status inicial
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    const isAdmin = profile?.role === "admin"
    const status = isAdmin ? "approved" : "pending"
    const approved_at = isAdmin ? new Date().toISOString() : null

    const safeVideoId = data.video_id || extractYouTubeId(data.embed_url) || null

    // 2. Insertar el nuevo cortometraje asociado al creador
    // NOTA: El trigger en BD se ocupará del generar el slug seguro.
    const { error } = await supabase.from("works").insert({
      creator_id: user.id,
      title: data.title,
      description: data.description,
      embed_url: data.embed_url,
      embed_provider: data.embed_provider,
      video_id: safeVideoId,
      thumbnail_url: data.thumbnail_url,
      duration_secs: data.duration_secs,
      category_id: data.category_id,
      release_year: data.release_year,
      status: status,
      approved_at: approved_at
    })

    if (error) {
      // Control de errores comunes como Unique Violation (slug repetido)
      if (error.code === "23505") {
         return { success: false, error: "Ya existe una obra con este título." }
      }
      throw error
    }

    // Purificamos las cachés del dashboard en general y la home para visualización instantánea
    revalidatePath("/", "layout")
    revalidatePath("/studio", "layout")

    return { success: true }
  } catch (err: any) {
    console.error("Submit work error:", err)
    return { success: false, error: err.message || "Error interno del servidor." }
  }
}
