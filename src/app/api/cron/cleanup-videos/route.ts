/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

/**
 * CRON JOB: Limpieza de Vídeos Fantasma
 * Se recomienda programar vía Vercel Cron (ej: cada 24h)
 * 
 * Este proceso verifica que los vídeos de YouTube sigan activos.
 * Si un vídeo ha sido borrado o marcado como privado, la obra se oculta del catálogo.
 */
export async function GET(request: Request) {
  // Verificación de seguridad (token de cron)
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createServerClient()
  const apiKey = process.env.YOUTUBE_API_KEY

  if (!apiKey) {
    return NextResponse.json({ error: 'Falta YOUTUBE_API_KEY' }, { status: 500 })
  }

  try {
    // 1. Obtener obras activas de YouTube
    const { data: works, error: fetchError } = await supabase
      .from('works')
      .select('id, video_id')
      .eq('embed_provider', 'youtube')
      .eq('status', 'approved')

    if (fetchError) throw fetchError
    if (!works || works.length === 0) {
      return NextResponse.json({ message: 'No hay vídeos para procesar.' })
    }

    // 2. Procesar en lotes de 50 (límite de la YouTube API)
    const ghostVideos: string[] = []
    
    for (let i = 0; i < works.length; i += 50) {
      const chunk = works.slice(i, i + 50)
      const ids = chunk.map(w => w.video_id).join(',')

      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=id&id=${ids}&key=${apiKey}`
      )
      const data = await res.json()
      
      const activeIds = new Set(data.items?.map((item: any) => item.id) || [])

      // Detectar IDs que no devolvieron resultados (fantasmas)
      for (const work of chunk) {
        if (!activeIds.has(work.video_id)) {
          ghostVideos.push(work.id)
        }
      }
    }

    // 3. Ocultar vídeos fantasmas del catálogo
    if (ghostVideos.length > 0) {
      const { error: updateError } = await supabase
        .from('works')
        .update({ 
          status: 'rejected', 
          rejection_reason: 'Vídeo original no disponible (Ghost Video)' 
        })
        .in('id', ghostVideos)

      if (updateError) throw updateError
    }

    return NextResponse.json({
      processed: works.length,
      ghosts_found: ghostVideos.length,
      success: true
    })

  } catch (error: any) {
    console.error('CRON ERROR:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
