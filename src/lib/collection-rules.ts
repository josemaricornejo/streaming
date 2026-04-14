/**
 * Reglas JSON para `public.collections.rules` (filas dinámicas).
 * MVP: include/exclude por slug de tag + orden.
 */

export type CollectionSort = "rating_desc" | "latest"

export type CollectionRules = {
  /** Slugs de tags: la obra entra si tiene al menos uno (OR). Vacío = sin filtro por tag. */
  include?: string[]
  /** Slugs de tags: se excluye la obra si tiene cualquiera de estos tags. */
  exclude?: string[]
  sort?: CollectionSort
}

export function parseCollectionRules(json: unknown): CollectionRules {
  if (!json || typeof json !== "object") return {}
  const o = json as Record<string, unknown>
  const include = Array.isArray(o.include) ? o.include.map(String).filter(Boolean) : []
  const exclude = Array.isArray(o.exclude) ? o.exclude.map(String).filter(Boolean) : []
  const sort = o.sort === "latest" ? "latest" : "rating_desc"
  return { include, exclude, sort }
}
