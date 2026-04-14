/* eslint-disable */
import { NextResponse } from "next/server"
import { extractYouTubeId, parseIsoDuration } from "@/lib/video-utils"

export async function POST(req: Request) {
  try {
    const { url } = await req.json()

    if (!url) {
      return NextResponse.json({ error: "URL no proporcionada" }, { status: 400 })
    }

    // --- YOUTUBE LOGIC ---
    const ytId = extractYouTubeId(url)
    if (ytId) {
      const apiKey = process.env.YOUTUBE_API_KEY
      if (!apiKey) {
         console.warn("No hay YOUTUBE_API_KEY configurada. Fallback ciego.")
         return fallbackYoutubeInfo(ytId)
      }

      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ytId}&key=${apiKey}`
      )
      const data = await res.json()

      if (!data.items || data.items.length === 0) {
        return NextResponse.json({ error: "Vídeo de YouTube no encontrado o privado" }, { status: 404 })
      }

      const item = data.items[0]
      const snippet = item.snippet
      const contentDetails = item.contentDetails

      // Intentamos pillar la mejor resolución posible
      const thumbnails = snippet.thumbnails
      const thumbnailUrl = 
        thumbnails.maxres?.url || 
        thumbnails.standard?.url || 
        thumbnails.high?.url || 
        thumbnails.default?.url

      const durationSecs = parseIsoDuration(contentDetails.duration)

      return NextResponse.json({
        provider: "youtube",
        video_id: ytId,
        title: snippet.title,
        description: snippet.description || "",
        thumbnail_url: thumbnailUrl,
        duration_secs: durationSecs,
        tags: snippet.tags || [],
        author: snippet.channelTitle || "Unknown author",
        original_url: `https://www.youtube.com/watch?v=${ytId}`,
      })
    }
    return NextResponse.json({ error: "URL inválida. Solo se admite YouTube en MVP." }, { status: 400 })

  } catch (error: any) {
    console.error("Video metadata API error:", error)
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 })
  }
}

// Fallback por si en algún entorno local se borra la KEY pero quieren seguir probando
function fallbackYoutubeInfo(ytId: string) {
  return NextResponse.json({
    provider: "youtube",
    video_id: ytId,
    title: "YouTube Video", // Sin API no sabemos el título
    description: "",
    thumbnail_url: `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
    duration_secs: 0, // Imposible saberlo sin API
    tags: [],
    author: "Unknown author",
    original_url: `https://www.youtube.com/watch?v=${ytId}`,
  })
}
