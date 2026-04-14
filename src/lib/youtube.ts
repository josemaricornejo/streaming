/**
 * Motor central de integración con la YouTube Data API v3
 * Extrae metadatos, miniaturas y duración de vídeos.
 */

export interface YouTubeMetadata {
  videoId: string
  title: string
  thumbnailUrl: string
  durationMinutes: number
  description: string
}

/**
 * Extrae el ID de vídeo único de una URL de YouTube 
 */
export function extractYouTubeId(url: string): string | null {
  const input = url.trim()
  if (!input) return null

  try {
    const parsed = new URL(input)
    const host = parsed.hostname.replace(/^www\./, "")

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v")
      if (v && v.length === 11) return v

      const segments = parsed.pathname.split("/").filter(Boolean)
      const candidate = segments[1] && ["shorts", "embed", "v"].includes(segments[0]) ? segments[1] : null
      if (candidate && candidate.length === 11) return candidate
    }

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0]
      if (id && id.length === 11) return id
    }
  } catch {
    // fallback regex for malformed URLs
  }

  const match = input.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|v\/))([A-Za-z0-9_-]{11})/)
  return match?.[1] ?? null
}

/**
 * Consulta la API Data v3 de Google para obtener la ficha completa
 */
export async function getYouTubeMetadata(url: string): Promise<YouTubeMetadata | null> {
  const videoId = extractYouTubeId(url)
  if (!videoId) return null

  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    console.warn("YouTube API Key no configurada en variables de entorno.")
    return null
  }

  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${videoId}&key=${apiKey}`
    )
    const data = await res.json()

    if (!data.items || data.items.length === 0) return null

    const item = data.items[0]
    const snippet = item.snippet
    const contentDetails = item.contentDetails

    // Thumbnail de alta resolución
    const thumbnailUrl = 
      snippet.thumbnails?.maxres?.url || 
      snippet.thumbnails?.standard?.url || 
      snippet.thumbnails?.high?.url || 
      "https://images.unsplash.com/photo-1485846234645-a62644ef7467?w=1280&h=720&fit=crop"

    // Parsear duración ISO8601 (Ej: PT15M33S) a minutos enteros
    const durationMinutes = parseISO8601ToMinutes(contentDetails.duration)

    return {
      videoId,
      title: snippet.title,
      thumbnailUrl,
      durationMinutes,
      description: snippet.description?.substring(0, 500) || ""
    }
  } catch (error) {
    console.error("Error fetching YouTube Metadata:", error)
    return null
  }
}

/**
 * Utilidad privada para convertir duraciones de YouTube a minutos
 */
function parseISO8601ToMinutes(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0

  const hours = parseInt(match[1] || "0")
  const minutes = parseInt(match[2] || "0")
  const seconds = parseInt(match[3] || "0")

  const totalMinutes = (hours * 60) + minutes + (seconds > 30 ? 1 : 0)
  return totalMinutes
}
