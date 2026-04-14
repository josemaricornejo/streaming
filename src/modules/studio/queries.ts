import { createServerClient } from "@/lib/supabase/server"

export interface Category {
  id: string
  name: string
  slug: string
}

export async function getCategories(): Promise<Category[]> {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug")
    .order("name", { ascending: true })

  if (error) {
    console.error("Error fetching categories:", error)
    return []
  }

  return (data || []) as unknown as Category[]
}

export interface MyWork {
  id: string
  title: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  thumbnail_url: string | null
  video_id: string | null
  embed_provider: 'youtube' | 'vimeo' | null
  category: {
    name: string
  }
}

/**
 * Obtiene las obras enviadas por el usuario actual para el Dashboard del Studio.
 */
export async function getMyWorks(): Promise<MyWork[]> {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from("works")
    .select(`
      id,
      title,
      status,
      created_at,
      thumbnail_url,
      video_id,
      embed_provider,
      category:categories(name)
    `)
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching my works:", error)
    return []
  }

  return data as unknown as MyWork[]
}
