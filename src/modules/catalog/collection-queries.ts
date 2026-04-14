import { createServerClient } from "@/lib/supabase/server"
import type { CollectionRules } from "@/lib/collection-rules"
import { parseCollectionRules } from "@/lib/collection-rules"
import {
  FEATURED_WORKS_SELECT,
  getLatestWorks,
  getTopRatedWorks,
  mapWorksToCatalog,
} from "@/modules/catalog/queries"
import type { CatalogWork } from "@/types/supabase"

const BATCH = 1000
const MAX_BATCHES = 100
/** Máximo de obras por fila en home (colecciones); evita respuestas enormes. */
export const COLLECTION_HOME_CAP = 5000

export type HomeCollectionRow = {
  slug: string
  name: string
  works: CatalogWork[]
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

/**
 * Obras que cumplen las reglas (tags + orden). Respeta tope COLLECTION_HOME_CAP.
 */
export async function getWorksForCollectionRules(
  rules: CollectionRules,
  cap: number = COLLECTION_HOME_CAP
): Promise<CatalogWork[]> {
  const supabase = createServerClient()
  const include = rules.include ?? []
  const exclude = rules.exclude ?? []
  const sort = rules.sort ?? "rating_desc"

  let workIds: string[] | null = null

  if (include.length > 0) {
    const { data: tagRows, error: tagErr } = await supabase.from("tags").select("id").in("slug", include)
    if (tagErr || !tagRows?.length) return []
    const tagIds = tagRows.map((t) => t.id)
    const { data: wts } = await supabase.from("work_tags").select("work_id").in("tag_id", tagIds)
    const set = new Set<string>()
    for (const row of wts ?? []) set.add(row.work_id as string)
    workIds = Array.from(set)
    if (workIds.length === 0) return []
  }

  if (exclude.length > 0) {
    const { data: exTags } = await supabase.from("tags").select("id").in("slug", exclude)
    const exTagIds = exTags?.map((t) => t.id) ?? []
    if (exTagIds.length) {
      const { data: exWts } = await supabase.from("work_tags").select("work_id").in("tag_id", exTagIds)
      const excludeSet = new Set((exWts ?? []).map((r) => r.work_id as string))
      if (workIds) {
        workIds = workIds.filter((id) => !excludeSet.has(id))
      } else {
        const { data: allRows } = await supabase
          .from("works")
          .select("id")
          .eq("status", "approved")
          .is("deleted_at", null)
        workIds = (allRows ?? []).map((w) => w.id as string).filter((id) => !excludeSet.has(id))
      }
    }
  }

  const baseSelect = () => {
    let q = supabase
      .from("works")
      .select(FEATURED_WORKS_SELECT)
      .eq("status", "approved")
      .is("deleted_at", null)
      .order("is_staff_pick", { ascending: false })
    if (sort === "latest") {
      q = q.order("created_at", { ascending: false })
    } else {
      q = q.order("rating_bayesian", { ascending: false })
    }
    return q
  }

  if (!workIds) {
    const acc: unknown[] = []
    let start = 0
    for (let i = 0; i < MAX_BATCHES; i++) {
      const { data, error } = await baseSelect().range(start, start + BATCH - 1)
      if (error) {
        console.error("collection works (sin filtro tag):", error)
        break
      }
      if (!data?.length) break
      acc.push(...data)
      if (acc.length >= cap) break
      if (data.length < BATCH) break
      start += BATCH
    }
    return mapWorksToCatalog(acc.slice(0, cap))
  }

  if (workIds.length === 0) return []

  const acc: unknown[] = []
  for (const part of chunk(workIds, 120)) {
    let q = supabase
      .from("works")
      .select(FEATURED_WORKS_SELECT)
      .eq("status", "approved")
      .is("deleted_at", null)
      .in("id", part)
      .order("is_staff_pick", { ascending: false })
    if (sort === "latest") {
      q = q.order("created_at", { ascending: false })
    } else {
      q = q.order("rating_bayesian", { ascending: false })
    }
    const { data, error } = await q
    if (error) {
      console.error("collection works (filtrado):", error)
      continue
    }
    acc.push(...(data ?? []))
    if (acc.length >= cap) break
  }

  const mapped = mapWorksToCatalog(acc)
  const sorted =
    sort === "latest"
      ? [...mapped].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      : [...mapped].sort((a, b) => Number(b.rating_bayesian) - Number(a.rating_bayesian))
  return sorted.slice(0, cap)
}

/**
 * Colecciones activas para la home, con obras resueltas por reglas.
 * Si la tabla no existe o falla, usa el fallback clásico (top + latest).
 */
export async function getHomeCollectionRows(): Promise<HomeCollectionRow[]> {
  const supabase = createServerClient()

  const { data: cols, error } = await supabase
    .from("collections")
    .select("slug, name, rules, sort_order")
    .eq("is_active", true)
    .eq("show_on_home", true)
    .order("sort_order", { ascending: true })

  if (error || !cols?.length) {
    if (error) console.warn("collections: fallback a top/latest", error.message)
    return getHomeCollectionRowsFallback()
  }

  const rows: HomeCollectionRow[] = []
  for (const c of cols) {
    const rules = parseCollectionRules(c.rules)
    const works = await getWorksForCollectionRules(rules, COLLECTION_HOME_CAP)
    rows.push({ slug: c.slug, name: c.name, works })
  }
  return rows
}

async function getHomeCollectionRowsFallback(): Promise<HomeCollectionRow[]> {
  const [topWorks, latestWorks] = await Promise.all([getTopRatedWorks("all"), getLatestWorks("all")])
  return [
    { slug: "top-rated", name: "Lo más valorado", works: topWorks },
    { slug: "latest", name: "Recién añadidos", works: latestWorks },
  ]
}
