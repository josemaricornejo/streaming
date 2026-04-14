import { notFound } from "next/navigation"
import { Metadata } from "next"

import { getWorkDetailBySlug, getUserWorkContext } from "@/modules/catalog/queries"
import { CinematicPlayer } from "@/modules/catalog/components/cinematic-player"
import { AiStackDisplay } from "@/modules/catalog/components/ai-stack-display"
import { StarRating } from "@/modules/catalog/components/star-rating"
import { InteractiveRating } from "@/modules/catalog/components/interactive-rating"
import { BookmarkButton } from "@/modules/catalog/components/bookmark-button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Clock, Calendar, Users, Share2 } from "lucide-react"
import { createServerClient } from "@/lib/supabase/server"

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const work = await getWorkDetailBySlug(params.slug)
  if (!work) return { title: "Fotograma perdido | AI Cinema" }

  return {
    title: `${work.title} (${work.release_year || "TBA"}) - Video`,
    description: work.description || "Descubre esta obra cinematográfica.",
    openGraph: {
      images: work.thumbnail_url ? [work.thumbnail_url] : [],
    },
  }
}

export default async function WorkDetailPage({ params }: { params: { slug: string } }) {
  const work = await getWorkDetailBySlug(params.slug)
  if (!work) notFound()

  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isLoggedIn = !!user

  const { isWatchlisted, userRating } = await getUserWorkContext(work.id)

  // Manejo de la extracción manual del stack de herramientas ya que vienen por JSON
  const tags = Array.isArray(work.tags) ? (work.tags as string[]) : []

  return (
    <main className="min-h-screen bg-background pb-32">
      
      {/* ── 1. Cabecera Aislada: El Reproductor Full Bleed ── */}
      <section className="w-full bg-black border-b border-zinc-900">
        <CinematicPlayer 
          videoId={work.video_id || ""} 
          provider={work.embed_provider} 
          thumbnailUrl={work.thumbnail_url || undefined} 
        />
      </section>

      {/* ── 2. Contenedor Maestro: Grid Asimétrico ── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-10 sm:mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-12 lg:gap-16">
          
           {/* Columna Izquierda: Información Narrativa (2/3 de la parrilla en Desktop) */}
          <article className="space-y-8">
            
            {/* Cabecera del Título */}
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <Badge variant="outline" className="text-primary border-primary bg-primary/10 tracking-widest text-[10px] uppercase">
                  {work.category_name || "Sin Categoría"}
                </Badge>
                {work.is_staff_pick && (
                  <Badge variant="default" className="bg-amber-500 text-black border-0 tracking-widest text-[10px] uppercase font-bold hover:bg-amber-400">
                    ★ Seleccionado por Curadores
                  </Badge>
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-zinc-100">
                {work.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-zinc-400 font-mono">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-zinc-500" /> {work.release_year || "TBA"}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-zinc-500" /> {(work.duration || work.duration_secs) ? Math.round((work.duration || work.duration_secs || 0) / 60) : 0} Minutos
                </span>
              </div>
            </div>

            <Separator className="bg-zinc-800" />

            {/* Sinopsis y Créditos */}
            <div className="space-y-6">
              <div>
                <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-500 mb-3">
                  Sinopsis del director
                </h3>
                <p className="text-lg leading-relaxed text-zinc-300 font-serif whitespace-pre-wrap">
                  {work.description || "El director ha decidido no incluir sinopsis."}
                </p>
              </div>

              {/* Perfil del director extraído del Join real */}
              <div className="flex items-center gap-4 bg-zinc-900/50 p-4 border border-zinc-800/60 rounded-lg">
                <div className="h-12 w-12 overflow-hidden rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center shrink-0">
                  {work.creator_avatar_url ? (
                    <img src={work.creator_avatar_url} alt="Director avatar" className="object-cover w-full h-full" />
                  ) : (
                    <span className="font-bold text-sm text-zinc-500">{work.creator_username[0].toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-0.5">Dirigido por</p>
                  <p className="text-sm font-semibold text-zinc-200">
                    {work.creator_display_name || `@${work.creator_username}`}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    {work.creator_bio ? `"${work.creator_bio.substring(0, 50)}..."` : "(Conexión de autor activa)"}
                  </p>
                </div>
              </div>
            </div>

          </article>


          {/* Columna Derecha: Stack, Scoring y Acciones Sociales (1/3 de la parrilla en Desktop) */}
          <aside className="space-y-6 lg:mt-2">
            
            {/* Caja de Calificación */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col items-center justify-center text-center backdrop-blur-sm">
              <span className="text-5xl border-b border-primary/20 pb-2 font-black text-transparent bg-clip-text" style={{
                backgroundImage: "linear-gradient(180deg, #fff 0%, #a1a1aa 100%)"
              }}>
                {(work.rating_bayesian || 0).toFixed(1)}
              </span>
              <div className="mt-4 mb-2 flex justify-center">
                <StarRating value={work.rating_bayesian || 0} size="md" />
              </div>
              <p className="text-xs text-zinc-500 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                <Users className="h-3.5 w-3.5" />
                {work.rating_count} valoraciones
              </p>
            </div>

            {/* Tags */}
            <AiStackDisplay tools={tags} />

            {/* Botonera lateral */}
            <div className="flex flex-col gap-5 pt-4">
              
              {/* Votación interactiva */}
              <div className="rounded-lg border border-dashed border-zinc-700/50 p-4 bg-zinc-950/30">
                <p className="text-center text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3">Tu Veredicto</p>
                <InteractiveRating 
                  workId={work.id} 
                  initialRating={userRating} 
                  isLoggedIn={isLoggedIn} 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <BookmarkButton 
                  workId={work.id} 
                  initialWatchlisted={isWatchlisted} 
                  isLoggedIn={isLoggedIn} 
                />
                <Button variant="outline" className="gap-2 border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:text-white transition-colors">
                  <Share2 className="h-4 w-4" /> Compartir
                </Button>
              </div>
            </div>

          </aside>

        </div>
      </section>

    </main>
  )
}

