/**
 * Utilidades para el manejo de vídeos (YouTube, Vimeo, etc.)
 */

export function extractYouTubeId(url: string): string | null {
  const input = url.trim()
  if (!input) return null

  try {
    const parsed = new URL(input)
    const host = parsed.hostname.replace(/^www\./, "")

    // youtube.com/watch?v=VIDEO_ID
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v")
      if (v && v.length === 11) return v

      // youtube.com/shorts/VIDEO_ID or /embed/VIDEO_ID
      const segments = parsed.pathname.split("/").filter(Boolean)
      const candidate = segments[1] && ["shorts", "embed", "v"].includes(segments[0]) ? segments[1] : null
      if (candidate && candidate.length === 11) return candidate
    }

    // youtu.be/VIDEO_ID
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0]
      if (id && id.length === 11) return id
    }
  } catch {
    // Fallback regex for malformed URLs
  }

  const match = input.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|v\/))([A-Za-z0-9_-]{11})/)
  return match?.[1] ?? null
}

// Extrae el ID de un vídeo de Vimeo
export function extractVimeoId(url: string): string | null {
  const regExp = /(?:www\.|player\.)?vimeo.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:[a-zA-Z0-9_\-]+)?/i;
  const match = url.match(regExp);
  return match ? match[1] : null;
}

// Convierte duración ISO 8601 (Ej. PT15M33S) a segundos
export function parseIsoDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1]) || 0;
  const minutes = parseInt(match[2]) || 0;
  const seconds = parseInt(match[3]) || 0;

  return (hours * 3600) + (minutes * 60) + seconds;
}
