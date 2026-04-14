import { extractYouTubeId } from "@/lib/video-utils"

export function parseUniqueUrls(urlsText: string): string[] {
  return Array.from(
    new Set(
      urlsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    )
  )
}

export function validateYouTubeUrl(url: string): { valid: boolean; videoId?: string; error?: string } {
  const videoId = extractYouTubeId(url)
  if (!videoId) {
    return { valid: false, error: "URL inválida de YouTube" }
  }
  return { valid: true, videoId }
}

export function suggestCategoryId(
  text: string,
  categories: Array<{ id: string; name: string; slug: string }>
): { id: string; name: string } | null {
  const normalized = text.toLowerCase()
  
  // Mapeos adicionales para mejorar la detección
  const keywordMap: Record<string, string[]> = {
    "ciencia-ficcion": ["sci-fi", "robot", "future", "space", "astronaut", "cyberpunk"],
    "terror": ["horror", "scary", "ghost", "dark", "blood", "monster"],
    "animacion": ["animation", "lego", "cartoon", "3d", "render"],
    "accion": ["action", "fight", "car", "explosion", "chase"],
    "surrealismo": ["dream", "surreal", "weird", "impossible"],
  }

  // Primero buscar coincidencia directa por nombre/slug
  let match = categories.find(
    (cat) => normalized.includes(cat.name.toLowerCase()) || normalized.includes(cat.slug.toLowerCase())
  )

  // Si no hay coincidencia directa, buscar por palabras clave
  if (!match) {
    for (const [slug, keywords] of Object.entries(keywordMap)) {
      if (keywords.some(kw => normalized.includes(kw))) {
        match = categories.find(c => c.slug === slug)
        if (match) break
      }
    }
  }

  return match ? { id: match.id, name: match.name } : null
}
