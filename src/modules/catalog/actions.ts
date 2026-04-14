/* eslint-disable */
"use server"

import { revalidatePath } from "next/cache"
import { createServerClient } from "@/lib/supabase/server"

/**
 * Añade o quita una obra de la lista personal del usuario logueado.
 * Retorna el nuevo estado booleano para actualizar la UI si hiciera falta.
 */
export async function toggleWatchlist(workId: string): Promise<{ success: boolean; isWatchlisted: boolean; error?: string }> {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, isWatchlisted: false, error: "Debes iniciar sesión." }
    }

    // Comprobar estado actual
    const { data: watchData } = await supabase
      .from("watchlist")
      .select("created_at")
      .eq("user_id", user.id)
      .eq("work_id", workId)
      .single()

    const isWatchlisted = !!watchData

    if (isWatchlisted) {
      const { error } = await supabase
        .from("watchlist")
        .delete()
        .eq("user_id", user.id)
        .eq("work_id", workId)

      if (error) throw error
      revalidatePath(`/works`) // Purga la caché de obras
      return { success: true, isWatchlisted: false }
    } else {
      const { error } = await supabase
        .from("watchlist")
        .insert({ user_id: user.id, work_id: workId })

      if (error) throw error
      revalidatePath(`/works`)
      return { success: true, isWatchlisted: true }
    }
  } catch (error: any) {
    console.error("Watchlist toggle failed:", error)
    return { success: false, isWatchlisted: false, error: error.message }
  }
}

/**
 * Ejecuta el envío de una nueva puntuación mediante RPC a upsert_review.
 */
export async function submitRating(workId: string, rating: number): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "Debes iniciar sesión para votar." }
    }

    if (rating < 1 || rating > 10) {
      return { success: false, error: "Voto inválido." }
    }

    // Ejecutamos la función de postgres que auto-maneja el upsert de review 
    // y la recomputación del Rating Bayesiano en el trigger/logic 
    // NOTA: Para supabase js 'upsert' funciona directo si id es PK compuesta (user_id, work_id)
    const { error } = await supabase
      .from("reviews")
      .upsert({ user_id: user.id, work_id: workId, rating }, { onConflict: 'user_id, work_id' })

    if (error) throw error
    
    // Purga las páginas cacheadas para que otros usuarios vean el nuevo Bayesian Ranking
    revalidatePath(`/works`)
    revalidatePath(`/`) 

    return { success: true }
  } catch (error: any) {
    console.error("Submit rating failed:", error)
    return { success: false, error: error.message }
  }
}
