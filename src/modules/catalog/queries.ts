import { createServerClient } from "@/lib/supabase/server"
import type { CatalogWork, Category, WorkDetail } from "@/types/supabase"

export const FEATURED_WORKS_SELECT = `
  id,
  title,
  slug,
  description,
  embed_url,
  embed_provider,
  video_id,
  thumbnail_url,
  duration_secs,
  rating_count,
  rating_sum,
  rating_bayesian,
  is_staff_pick,
  release_year,
  approved_at,
  created_at,
  creator:profiles!creator_id(
    id,
    username,
    display_name,
    avatar_url
  ),
  category:categories(
    id,
    name,
    slug
  )
`

/** PostgREST suele devolver como mucho ~1000 filas por petición; encadenamos rangos para “todos”. */
const FEATURED_FETCH_BATCH = 1000
const FEATURED_MAX_BATCHES = 100

export function mapWorksToCatalog(rows: unknown[]): CatalogWork[] {
  return (rows || []).map((w) => {
    const row = w as Record<string, unknown>
    const creator = row.creator as
      | { id?: string; username?: string; display_name?: string | null; avatar_url?: string | null }
      | undefined
    const category = row.category as { id?: string; name?: string | null; slug?: string | null } | undefined
    const ratingCount = Number(row.rating_count || 0)
    const ratingSum = Number(row.rating_sum || 0)
    return {
      ...row,
      duration: Number(row.duration_secs || 0),
      youtube_url: (row.embed_url as string | null) || null,
      tags: [],
      creator_id: creator?.id,
      creator_username: creator?.username,
      creator_display_name: creator?.display_name,
      creator_avatar_url: creator?.avatar_url,
      category_id: category?.id,
      category_name: category?.name,
      category_slug: category?.slug,
      rating_avg: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : null,
    }
  }) as unknown as CatalogWork[]
}

function buildFeaturedWorksQuery(sortBy: "top" | "recent") {
  const supabase = createServerClient()
  let query = supabase
    .from("works")
    .select(FEATURED_WORKS_SELECT)
    .eq("status", "approved")
    .is("deleted_at", null)
    .order("is_staff_pick", { ascending: false })

  if (sortBy === "top") {
    query = query.order("rating_bayesian", { ascending: false })
  } else {
    query = query.order("created_at", { ascending: false })
  }
  return query
}

async function fetchAllFeaturedWorks(sortBy: "top" | "recent"): Promise<CatalogWork[]> {
  const acc: unknown[] = []
  let start = 0
  for (let i = 0; i < FEATURED_MAX_BATCHES; i++) {
    const { data, error } = await buildFeaturedWorksQuery(sortBy).range(
      start,
      start + FEATURED_FETCH_BATCH - 1
    )
    if (error) {
      console.error("Error obteniendo cartelera (lote):", error)
      break
    }
    if (!data?.length) break
    acc.push(...data)
    if (data.length < FEATURED_FETCH_BATCH) break
    start += FEATURED_FETCH_BATCH
  }
  return mapWorksToCatalog(acc)
}

/**
 * Lista obras aprobadas para la cartelera pública.
 * @param limit Número máximo de filas, o `"all"` para traer todas (en lotes).
 */
export async function getFeaturedWorks(
  limit: number | "all" = 12,
  sortBy: "top" | "recent" = "top"
): Promise<CatalogWork[]> {
  if (limit === "all") {
    return fetchAllFeaturedWorks(sortBy)
  }

  const { data, error } = await buildFeaturedWorksQuery(sortBy).limit(limit)

  if (error) {
    console.error("Error obteniendo cartelera:", error)
    return []
  }

  return mapWorksToCatalog((data as unknown[]) || [])
}

/**
 * Obtiene todos los detalles de una obra mediante su SLUG.
 * Mapea desde la vista 'work_detail'. Notar que la vista de detalle exige
 * filtro manual de status para perfiles públicos.
 */
export async function getWorkDetailBySlug(slug: string): Promise<WorkDetail | null> {
  const supabase = createServerClient()

  const { data, error } = await supabase
    .from("work_detail")
    .select("*")
    .eq("slug", slug)
    .eq("status", "approved") // Asegurar que es de dominio público
    .single()

  if (error) {
    if (error.code !== "PGRST116") {
      // PGRST116 = NO DATA FOUND (Es normal si el slug es falso, evitamos imprimirlo pánico)
      console.error(`Error obteniendo obra (slug=${slug}):`, error)
    }
    return null
  }

  return data as WorkDetail
}

/**
 * Obtiene el contexto interactivo de un usuario (si existe) sobre una obra:
 * ¿La tiene en la watchlist? ¿Ya la ha votado?
 */
export async function getUserWorkContext(workId: string) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isWatchlisted = false
  let userRating = 0

  if (!user) {
    return { isWatchlisted, userRating }
  }

  // Comprobar Watchlist
  const { data: watchData } = await supabase
    .from("watchlist")
    .select("created_at")
    .eq("user_id", user.id)
    .eq("work_id", workId)
    .single()

  if (watchData) isWatchlisted = true

  // Comprobar Review/Rating previo
  const { data: ratingData } = await supabase
    .from("reviews")
    .select("rating")
    .eq("user_id", user.id)
    .eq("work_id", workId)
    .single()

  if (ratingData) userRating = ratingData.rating

  return { isWatchlisted, userRating }
}

/**
 * Obtiene las obras de una categoría específica por su slug.
 */
export async function getWorksByCategory(
  categorySlug: string,
  options?: {
    sort?: "top" | "recent"
    duration?: "short" | "long"
    minRating?: number
  }
): Promise<CatalogWork[]> {
  const supabase = createServerClient()

  let query = supabase
    .from("works")
    .select(`
      id,
      title,
      slug,
      description,
      embed_url,
      embed_provider,
      video_id,
      thumbnail_url,
      duration_secs,
      rating_count,
      rating_sum,
      rating_bayesian,
      is_staff_pick,
      release_year,
      approved_at,
      created_at,
      creator:profiles!creator_id(
        id, username, display_name, avatar_url
      ),
      category:categories!inner(
        id, name, slug
      )
    `)
    .eq("category.slug", categorySlug)
    .eq("status", "approved")
    .is("deleted_at", null)

  if (options?.duration === "short") query = query.lte("duration_secs", 20 * 60)
  if (options?.duration === "long") query = query.gt("duration_secs", 20 * 60)
  if (options?.minRating) query = query.gte("rating_bayesian", options.minRating)

  if (options?.sort === "top") {
    query = query.order("rating_bayesian", { ascending: false })
  } else {
    query = query.order("created_at", { ascending: false })
  }

  const { data, error } = await query

  if (error) {
    console.error(`Error obteniendo obras de categoría ${categorySlug}:`, error)
    return []
  }

  return (((data as unknown[]) || []).map((w) => {
    const row = w as Record<string, unknown>
    const creator = row.creator as { id?: string; username?: string; display_name?: string | null; avatar_url?: string | null } | undefined
    const category = row.category as { id?: string; name?: string | null; slug?: string | null } | undefined
    const ratingCount = Number(row.rating_count || 0)
    const ratingSum = Number(row.rating_sum || 0)
    return {
      ...row,
      duration: Number(row.duration_secs || 0),
      youtube_url: (row.embed_url as string | null) || null,
      tags: [],
      creator_id: creator?.id,
      creator_username: creator?.username,
      creator_display_name: creator?.display_name,
      creator_avatar_url: creator?.avatar_url,
      category_id: category?.id,
      category_name: category?.name,
      category_slug: category?.slug,
      rating_avg: ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : null
    }
  })) as any as CatalogWork[]
}

export async function getTopRatedWorks(limit: number | "all" = 12): Promise<CatalogWork[]> {
  return getFeaturedWorks(limit, "top")
}

export async function getLatestWorks(limit: number | "all" = 12): Promise<CatalogWork[]> {
  return getFeaturedWorks(limit, "recent")
}

export async function getFeaturedCategories(limit = 8): Promise<Category[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, cover_url, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .limit(limit)
  if (error) return []
  return (data || []) as unknown as Category[]
}

/**
 * Obtiene la información básica de una categoría por su slug.
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .eq("slug", slug)
    .single()

  if (error) {
    if (error.code !== "PGRST116") {
      console.error(`Error obteniendo categoría ${slug}:`, error)
    }
    return null
  }

  return data as Category
}
