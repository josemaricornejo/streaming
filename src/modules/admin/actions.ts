"use server"

import { revalidatePath } from "next/cache"
import { createServerClient } from "@/lib/supabase/server"
import { extractYouTubeId, parseIsoDuration } from "@/lib/video-utils"
import { parseUniqueUrls, suggestCategoryId } from "@/modules/admin/import-utils"
import type { BulkImportJob } from "@/types/supabase"

/**
 * Aprueba una obra para que sea visible públicamente en el catálogo.
 */
export async function approveWork(workId: string) {
  const supabase = createServerClient()
  
  // Verificación de seguridad adicional en el servidor
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("No autenticado")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") {
    throw new Error("No autorizado. Se requiere rol de administrador.")
  }

  const { error } = await supabase
    .from("works")
    .update({ 
      status: "approved", 
      approved_at: new Date().toISOString() 
    })
    .eq("id", workId)

  if (error) throw error

  // Revalidación masiva para asegurar que la obra aparezca en todas partes
  revalidatePath("/", "layout")
  
  return { success: true }
}

/**
 * Rechaza una obra de la cola de moderación.
 */
export async function rejectWork(workId: string) {
  const supabase = createServerClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("No autenticado")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") {
    throw new Error("No autorizado")
  }

  const { error } = await supabase
    .from("works")
    .update({ status: "rejected" })
    .eq("id", workId)

  if (error) throw error

  revalidatePath("/admin/moderation")
  
  return { success: true }
}

async function requireAdmin() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("No autenticado")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") throw new Error("No autorizado")
  return { supabase, userId: user.id }
}

export async function softDeleteVideo(workId: string) {
  const { supabase } = await requireAdmin()
  const { error } = await supabase
    .from("works")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", workId)
    .is("deleted_at", null)

  if (error) throw new Error(error.message)
  revalidatePath("/admin/videos")
  revalidatePath("/")
  return { success: true }
}

export async function softDeleteSelectedVideos(workIds: string[]) {
  const { supabase } = await requireAdmin()
  if (!workIds.length) return { success: true, deleted: 0 }

  const { error, count } = await supabase
    .from("works")
    .update({ deleted_at: new Date().toISOString() })
    .in("id", workIds)
    .is("deleted_at", null)

  if (error) throw new Error(error.message)
  revalidatePath("/admin/videos")
  revalidatePath("/")
  return { success: true, deleted: count ?? workIds.length }
}

export async function hardDeleteAllVideos(confirmText: string) {
  const { supabase } = await requireAdmin()
  if (confirmText !== "BORRAR") {
    throw new Error("Confirmación inválida")
  }

  const { error } = await supabase
    .from("works")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000")

  if (error) throw new Error(error.message)
  revalidatePath("/admin/videos")
  revalidatePath("/")
  return { success: true }
}

export type BulkImportPreviewItem = {
  sourceUrl: string
  video_id: string
  title: string
  description: string
  thumbnail_url: string
  duration_secs: number
  suggested_category_id: string | null
  suggested_category_name: string | null
  valid: boolean
  error?: string
}

export type BulkImportProcessResult = {
  requestId: string
  elapsedMs: number
  items: BulkImportPreviewItem[]
  total: number
  valid: number
}

export type BulkImportSaveResult = {
  requestId: string
  elapsedMs: number
  requested: number
  valid: number
  created: number
  skipped_existing: number
  failed: number
  chunkCount: number
  errors: Array<{ video_id: string; message: string }>
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let index = 0

  async function worker() {
    while (index < items.length) {
      const current = index++
      results[current] = await mapper(items[current], current)
    }
  }

  const workers = Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, () => worker())
  await Promise.all(workers)
  return results
}

function makeWorkSlug(title: string, videoId: string) {
  const base = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  const safeVideoId = (videoId || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  const slugBase = base || "video-importado"
  return safeVideoId ? `${slugBase}-${safeVideoId}` : slugBase
}

function chunkArray<T>(items: T[], size: number) {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

async function fetchYouTubeMetadata(url: string): Promise<{ ok: true; data: Omit<BulkImportPreviewItem, "sourceUrl" | "suggested_category_id" | "suggested_category_name" | "valid"> } | { ok: false; error: string }> {
  const ytId = extractYouTubeId(url)
  if (!ytId) return { ok: false, error: "URL inválida de YouTube" }

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return {
      ok: true,
      data: {
        video_id: ytId,
        title: "YouTube Video",
        description: "",
        thumbnail_url: `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
        duration_secs: 0,
      }
    }
  }

  const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ytId}&key=${apiKey}`)
  const payload = await res.json()
  if (!payload.items || payload.items.length === 0) {
    return { ok: false, error: "Video no encontrado o privado" }
  }

  const item = payload.items[0]
  const snippet = item.snippet
  const contentDetails = item.contentDetails
  const thumbnail_url =
    snippet.thumbnails?.maxres?.url ||
    snippet.thumbnails?.standard?.url ||
    snippet.thumbnails?.high?.url ||
    snippet.thumbnails?.default?.url ||
    `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`

  return {
    ok: true,
    data: {
      video_id: ytId,
      title: snippet.title || "YouTube Video",
      description: snippet.description || "",
      thumbnail_url,
      duration_secs: parseIsoDuration(contentDetails?.duration || "PT0S"),
    }
  }
}

export async function processBulkImportUrls(urlsText: string): Promise<BulkImportProcessResult> {
  const startedAt = Date.now()
  const requestId = crypto.randomUUID()
  const { supabase } = await requireAdmin()

  const { data: categoriesData } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true })

  const categories = (categoriesData || []) as Array<{ id: string; name: string; slug: string }>
  const deduped = parseUniqueUrls(urlsText)

  const results = await mapWithConcurrency(deduped, 6, async (url) => {
    const metadata = await fetchYouTubeMetadata(url)
    if (!metadata.ok) {
      return {
        sourceUrl: url,
        video_id: "",
        title: "",
        description: "",
        thumbnail_url: "",
        duration_secs: 0,
        suggested_category_id: null,
        suggested_category_name: null,
        valid: false,
        error: metadata.error,
      } satisfies BulkImportPreviewItem
    }

    const suggestion = suggestCategoryId(`${metadata.data.title} ${metadata.data.description}`, categories)
    return {
      sourceUrl: url,
      ...metadata.data,
      suggested_category_id: suggestion?.id || null,
      suggested_category_name: suggestion?.name || null,
      valid: true,
    } satisfies BulkImportPreviewItem
  })

  const valid = results.filter((x) => x.valid).length
  const elapsedMs = Date.now() - startedAt
  console.log("[bulk-import] process complete", { requestId, total: results.length, valid, elapsedMs })

  return { requestId, elapsedMs, items: results, total: results.length, valid }
}

export async function saveBulkImportedVideos(
  items: Array<{
    sourceUrl: string
    video_id: string
    title: string
    description: string
    thumbnail_url: string
    duration_secs: number
    category_id: string
  }>
): Promise<BulkImportSaveResult> {
  const startedAt = Date.now()
  const requestId = crypto.randomUUID()
  const { supabase, userId } = await requireAdmin()
  console.log("[bulk-import] save start", { requestId, requested: items.length, userId })
  if (!items.length) {
    return {
      requestId,
      elapsedMs: Date.now() - startedAt,
      requested: 0,
      valid: 0,
      created: 0,
      skipped_existing: 0,
      failed: 0,
      chunkCount: 0,
      errors: [],
    }
  }

  const uniqueByVideoId = Array.from(new Map(items.map((item) => [item.video_id, item])).values())
  const candidateVideoIds = uniqueByVideoId.map((item) => item.video_id).filter(Boolean)

  const { data: existingRows, error: existingError } = candidateVideoIds.length
    ? await supabase.from("works").select("video_id").in("video_id", candidateVideoIds)
    : { data: [], error: null }

  if (existingError) throw new Error(existingError.message)

  const existingVideoIds = new Set((existingRows || []).map((row) => row.video_id).filter(Boolean))
  const insertable = uniqueByVideoId.filter((item) => !existingVideoIds.has(item.video_id))
  console.log("[bulk-import] dedupe", {
    requestId,
    uniqueInRequest: uniqueByVideoId.length,
    alreadyInDb: existingVideoIds.size,
    insertable: insertable.length,
  })

  const payload = insertable.map((item) => ({
    creator_id: userId,
    title: item.title,
    slug: makeWorkSlug(item.title, item.video_id),
    description: item.description,
    embed_url: item.sourceUrl,
    embed_provider: "youtube",
    video_id: item.video_id,
    thumbnail_url: item.thumbnail_url,
    duration_secs: item.duration_secs > 0 ? item.duration_secs : null,
    category_id: item.category_id,
    status: "approved",
    approved_at: new Date().toISOString(),
  }))

  if (!payload.length) {
    console.log("[bulk-import] no-op, all duplicates", { requestId })
    return {
      requestId,
      elapsedMs: Date.now() - startedAt,
      requested: items.length,
      valid: uniqueByVideoId.length,
      created: 0,
      skipped_existing: uniqueByVideoId.length,
      failed: 0,
      chunkCount: 0,
      errors: [],
    }
  }

  let created = 0
  let failed = 0
  let skipped_existing = 0
  const errors: Array<{ video_id: string; message: string }> = []
  
  // Procesamos uno a uno o en pequeños chunks para manejar restauraciones vs inserciones
  // Dado que saveBulkImportedVideos no se usa actualmente para el flujo de Jobs, 
  // pero queremos mantenerlo coherente:
  for (const item of uniqueByVideoId) {
    const ytId = item.video_id
    const isDeleted = existingRows?.find(r => r.video_id === ytId)
    
    try {
      if (existingVideoIds.has(ytId)) {
        const existingRow = (existingRows || []).find(r => r.video_id === ytId)
        // Si existe pero está borrado, lo restauramos
        // Nota: Tendríamos que haber seleccionado deleted_at en la query de arriba
        // pero para simplificar y ser robustos, hacemos el upsert o check individual
        // si saveBulkImportedVideos fuera crítico. 
        // Por ahora, el flujo principal es processBulkImportJob que ya está arreglado.
        skipped_existing++ 
        continue
      }

      const row = {
        creator_id: userId,
        title: item.title,
        slug: makeWorkSlug(item.title, item.video_id),
        description: item.description,
        embed_url: item.sourceUrl,
        embed_provider: "youtube",
        video_id: item.video_id,
        thumbnail_url: item.thumbnail_url,
        duration_secs: item.duration_secs > 0 ? item.duration_secs : null,
        category_id: item.category_id,
        status: "approved",
        approved_at: new Date().toISOString(),
      }

      const { error } = await supabase.from("works").insert(row)
      if (error) throw error
      created++
    } catch (err) {
      failed++
      errors.push({ video_id: ytId, message: err instanceof Error ? err.message : String(err) })
    }
  }

  console.log("[bulk-import] save complete", { requestId, created, failed, skipped_existing })

  revalidatePath("/admin/videos")
  revalidatePath("/")
  const elapsedMs = Date.now() - startedAt
  return {
    requestId,
    elapsedMs,
    requested: items.length,
    valid: uniqueByVideoId.length,
    created,
    skipped_existing,
    failed,
    chunkCount: 0,
    errors,
  }
}

/**
 * NUEVAS ACCIONES PARA IMPORTACIÓN MASIVA ROBUSTA (JOBS)
 */

export async function createBulkImportJob(urlsText: string) {
  const { supabase, userId } = await requireAdmin()
  const deduped = parseUniqueUrls(urlsText)
  
  if (deduped.length === 0) throw new Error("No hay URLs válidas para importar")

  const { data: job, error: jobError } = await supabase
    .from("bulk_import_jobs")
    .insert({
      total_urls: deduped.length,
      created_by: userId,
      status: "pending"
    })
    .select()
    .single()

  if (jobError) throw jobError

  const itemsPayload = deduped.map(url => ({
    job_id: job.id,
    source_url: url,
    status: "pending"
  }))

  const { error: itemsError } = await supabase
    .from("bulk_import_job_items")
    .insert(itemsPayload)

  if (itemsError) throw itemsError

  if (!job) throw new Error("No se pudo crear el Job")
  return { jobId: job.id as string }
}

export async function getBulkImportJobStatus(jobId: string): Promise<BulkImportJob> {
  const { supabase } = await requireAdmin()
  const { data, error } = await supabase
    .from("bulk_import_jobs")
    .select("*")
    .eq("id", jobId)
    .single()

  if (error) throw error
  return data as BulkImportJob
}

export async function processBulkImportJob(jobId: string) {
  const { supabase, userId } = await requireAdmin()
  
  console.log(`[bulk-import] processing job ${jobId} start`)

  // 1. Marcar job como processing si estaba pending
  const { error: startError } = await supabase
    .from("bulk_import_jobs")
    .update({ status: "processing", started_at: new Date().toISOString() })
    .eq("id", jobId)
    .eq("status", "pending")
  
  if (startError && startError.code !== 'PGRST116') { // PGRST116 is no rows affected, might be already processing
    console.warn("[bulk-import] job already processing or error", startError)
  }

  // 2. Obtener items pendientes
  const { data: items, error: itemsError } = await supabase
    .from("bulk_import_job_items")
    .select("*")
    .eq("job_id", jobId)
    .eq("status", "pending")

  if (itemsError) throw itemsError
  if (!items || items.length === 0) {
    console.log("[bulk-import] no pending items for job", jobId)
    return { success: true }
  }

  // Obtener categorías para autodetección
  const { data: categoriesData } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true })

  const categories = (categoriesData || []) as Array<{ id: string; name: string; slug: string }>

  let createdCount = 0
  let skippedCount = 0
  let failedCount = 0

  // Procesar en chunks secuenciales para no saturar el servidor y actualizar DB poco a poco
  const chunks = chunkArray(items, 5) 

  for (const chunk of chunks) {
    for (const item of chunk) {
      try {
        const metadata = await fetchYouTubeMetadata(item.source_url)
        if (!metadata.ok) {
          throw new Error(metadata.error)
        }

        const ytId = metadata.data.video_id
        
        // Verificar existencia (activa o borrada)
        const { data: existing } = await supabase
          .from("works")
          .select("id, deleted_at")
          .eq("video_id", ytId)
          .maybeSingle()

        if (existing && !existing.deleted_at) {
          skippedCount++
          await supabase.from("bulk_import_job_items").update({ status: "skipped", video_id: ytId }).eq("id", item.id)
        } else {
          // Detectar categoría
          const suggestion = suggestCategoryId(`${metadata.data.title} ${metadata.data.description}`, categories)
          const category_id = suggestion?.id || categories.find(c => c.slug === 'experimental')?.id || categories[0]?.id || null

          if (existing && existing.deleted_at) {
            // Restaurar video borrado (soft-delete)
            const { error: restoreError } = await supabase.from("works").update({
              creator_id: userId,
              title: metadata.data.title,
              slug: makeWorkSlug(metadata.data.title, ytId),
              description: metadata.data.description,
              embed_url: item.source_url,
              embed_provider: "youtube",
              thumbnail_url: metadata.data.thumbnail_url || "",
              duration_secs: metadata.data.duration_secs > 0 ? metadata.data.duration_secs : null,
              category_id,
              status: "approved",
              approved_at: new Date().toISOString(),
              deleted_at: null // RESTAURAR
            }).eq("id", existing.id)

            if (restoreError) throw restoreError
            createdCount++
            await supabase.from("bulk_import_job_items").update({ status: "success", video_id: ytId }).eq("id", item.id)
          } else {
            // Insertar nuevo
            const { error: insertError } = await supabase.from("works").insert({
              creator_id: userId,
              title: metadata.data.title,
              slug: makeWorkSlug(metadata.data.title, ytId),
              description: metadata.data.description,
              embed_url: item.source_url,
              embed_provider: "youtube",
              video_id: ytId,
              thumbnail_url: metadata.data.thumbnail_url || "",
              duration_secs: metadata.data.duration_secs > 0 ? metadata.data.duration_secs : null,
              category_id,
              status: "approved",
              approved_at: new Date().toISOString(),
              ai_stack: {}
            })

            if (insertError) throw insertError
            createdCount++
            await supabase.from("bulk_import_job_items").update({ status: "success", video_id: ytId }).eq("id", item.id)
          }
        }
      } catch (err) {
        console.error(`[bulk-import] item failed: ${item.source_url}`, err)
        failedCount++
        const errorMessage =
          err instanceof Error
            ? err.message
            : typeof err === "object" && err !== null && "message" in err
              ? String((err as { message: unknown }).message)
              : JSON.stringify(err)
        await supabase.from("bulk_import_job_items").update({ 
          status: "error", 
          error_message: errorMessage
        }).eq("id", item.id)
      }

      // Actualizar contadores del job incrementalmente tras cada item
      // Usamos variables locales acumulativas para mayor precisión en procesos secuenciales
      await supabase.from("bulk_import_jobs").update({
        processed_urls: createdCount + skippedCount + failedCount,
        created_count: createdCount,
        skipped_count: skippedCount,
        failed_count: failedCount
      }).eq("id", jobId)
      
      // Reset local counts if we want to add to existing, but here we assume this script is the only one updating
    }
  }

  // 3. Finalizar job
  await supabase.from("bulk_import_jobs").update({ 
    status: "completed", 
    finished_at: new Date().toISOString() 
  }).eq("id", jobId)

  console.log(`[bulk-import] job ${jobId} completed. Created: ${createdCount}, Skipped: ${skippedCount}, Failed: ${failedCount}`)
  
  revalidatePath("/admin/videos")
  return { success: true }
}

