import { createServerClient } from "@/lib/supabase/server"

export interface PendingWork {
  id: string
  title: string
  thumbnail_url: string
  created_at: string
  creator: {
    username: string
    display_name: string
  }
  category: {
    name: string
  }
}

/**
 * Recupera todas las obras que están esperando aprobación.
 */
export async function getPendingWorks(): Promise<PendingWork[]> {
  const supabase = createServerClient()
  
  const { data, error } = await supabase
    .from("works")
    .select(`
      id,
      title,
      thumbnail_url,
      created_at,
      creator:profiles!creator_id(username, display_name),
      category:categories(name)
    `)
    .eq("status", "pending")
    .order("created_at", { ascending: true })

  if (error) {
    console.error("Error fetching pending works:", error)
    return []
  }

  return data as unknown as PendingWork[]
}

export interface AdminVideoRow {
  id: string
  title: string
  slug: string
  thumbnail_url: string | null
  created_at: string
  status: "pending" | "approved" | "rejected"
  rating_bayesian: number
  rating_count: number
  category_name: string | null
}

export interface AdminCategoryOption {
  id: string
  name: string
  slug: string
}

export async function getAdminVideos(): Promise<AdminVideoRow[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from("works")
    .select(`
      id,
      title,
      slug,
      thumbnail_url,
      created_at,
      status,
      rating_bayesian,
      rating_count,
      category:categories(name)
    `)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching admin videos:", error)
    return []
  }

  return ((data as unknown[]) || []).map((row) => {
    const item = row as Record<string, unknown>
    const category = item.category as { name?: string | null } | null
    return {
      id: String(item.id || ""),
      title: String(item.title || ""),
      slug: String(item.slug || ""),
      thumbnail_url: (item.thumbnail_url as string | null) || null,
      created_at: String(item.created_at || ""),
      status: (item.status as "pending" | "approved" | "rejected") || "pending",
      rating_bayesian: Number(item.rating_bayesian || 0),
      rating_count: Number(item.rating_count || 0),
      category_name: category?.name || null,
    }
  })
}

export async function getAdminCategories(): Promise<AdminCategoryOption[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true })

  if (error) {
    console.error("Error fetching categories for admin:", error)
    return []
  }

  return data as AdminCategoryOption[]
}
