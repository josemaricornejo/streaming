import { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Play, Plus, Info, ChevronRight } from "lucide-react"
import { PosterCard } from "@/modules/catalog/components/poster-card"
import { MovieCarousel } from "@/modules/catalog/components/movie-carousel"
import { getTopRatedWorks, getFeaturedCategories, getWorksByCategory } from "@/modules/catalog/queries"
import { createServerClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: "Streaming Curado",
  description: "Descubre videos curados, mejor valorados y recién añadidos.",
}

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const supabase = createServerClient()
  const [topWorks, categories, { data: { user } }] = await Promise.all([
    getTopRatedWorks(10),
    getFeaturedCategories(12),
    supabase.auth.getUser()
  ])

  // Obtener rol si hay usuario
  const { data: profile } = user 
    ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null }
  
  const isAdmin = profile?.role === "admin"

  // El primer video del Top será el destacado (Hero)
  const featuredWork = topWorks[0]

  // Obtenemos videos para cada categoría en paralelo
  const categoriesWithWorks = await Promise.all(
    categories.map(async (cat) => {
      const works = await getWorksByCategory(cat.slug, { sort: "top" })
      return { ...cat, works: works.slice(0, 10) }
    })
  )

  // Filtramos categorías que no tengan videos
  const activeCategories = categoriesWithWorks.filter(c => c.works.length > 0)

  return (
    <main className="min-h-screen bg-background pb-20">
      
      {/* ── Prime Style Hero Inmersivo ──────────────────────────── */}
      {featuredWork && (
        <section className="relative w-full h-[70vh] sm:h-[85vh] overflow-hidden group">
          {/* Imagen de fondo full bleed */}
          <div className="absolute inset-0">
            <Image
              src={featuredWork.thumbnail_url || ""}
              alt={featuredWork.title}
              fill
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
              priority
            />
            {/* Degradados Prime Style: Oscuridad a la izquierda y abajo */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          </div>

          {/* Contenido del Hero (Lado izquierdo) */}
          <div className="relative h-full mx-auto max-w-full px-6 sm:px-12 lg:px-16 flex flex-col justify-center gap-6 z-20">
            <div className="max-w-xl space-y-4">
               {/* Titulo tipografía Prime */}
               <h1 className="text-4xl sm:text-7xl font-black text-white leading-tight tracking-tighter">
                 {featuredWork.title}
               </h1>
               
               <p className="text-zinc-300 text-sm sm:text-base leading-relaxed line-clamp-3 font-medium">
                 {featuredWork.description || "Una obra seleccionada para los amantes del cine generado con IA."}
               </p>

               <div className="flex items-center gap-3 pt-4">
                 <Link 
                   href={`/works/${featuredWork.slug}`}
                   className="inline-flex items-center justify-center gap-2 rounded-sm bg-white px-8 py-3.5 text-sm font-black uppercase tracking-widest text-black hover:bg-zinc-200 transition-colors"
                 >
                   <Play className="h-4 w-4 fill-black" /> Ver ahora
                 </Link>
                 <button className="h-12 w-12 rounded-full border border-white/20 bg-white/5 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/10 transition-colors">
                    <Plus className="h-5 w-5" />
                 </button>
                 <button className="h-12 w-12 rounded-full border border-white/20 bg-white/5 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/10 transition-colors">
                    <Info className="h-5 w-5" />
                 </button>
               </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Secciones de Contenido en Filas (Carruseles Horizontales) ───────────────── */}
      <div className="space-y-6 mt-12 pb-32">
        
        {/* Fila: Top Global (Siempre importante) */}
        <section className="w-full">
          <div className="mx-auto max-w-full px-6 sm:px-12 mb-2 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white tracking-tight">Las películas más populares de AI Cinema</h2>
            <Link 
              href="/top" 
              className="group/link flex items-center gap-0.5 text-[11px] font-bold text-zinc-400 hover:text-white transition-colors uppercase tracking-widest"
            >
              Ver más <ChevronRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
            </Link>
          </div>
          
          <MovieCarousel rowKey="top">
            {topWorks.map((work) => (
              <PosterCard key={`top-${work.id}`} work={work} isAdmin={isAdmin} />
            ))}
          </MovieCarousel>
        </section>

        {/* Filas Dinámicas por Categoría */}
        {activeCategories.map((cat) => (
          <section key={cat.id} className="w-full">
            <div className="mx-auto max-w-full px-6 sm:px-12 mb-2 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white tracking-tight">{cat.name} que pensamos que te gustarán</h2>
              <Link
                href={`/categories/${cat.slug}`}
                className="group/link flex items-center gap-0.5 text-[11px] font-bold text-zinc-400 hover:text-white transition-colors uppercase tracking-widest"
              >
                Ver más <ChevronRight className="h-4 w-4 transition-transform group-hover/link:translate-x-0.5" />
              </Link>
            </div>

            <MovieCarousel rowKey={cat.slug}>
              {cat.works.map((work) => (
                <PosterCard key={`${cat.slug}-${work.id}`} work={work} isAdmin={isAdmin} />
              ))}
            </MovieCarousel>
          </section>
        ))}

      </div>

      {/* Footer Minimalista Estilo Prime */}
      <footer className="mt-32 pt-16 pb-20 border-t border-zinc-900 bg-background/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col items-center gap-6">
           <p className="text-primary font-black text-2xl italic tracking-tighter">AI CINEMA</p>
           <div className="flex gap-8 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <a href="#" className="hover:text-white">Privacidad</a>
              <a href="#" className="hover:text-white">Términos</a>
              <a href="#" className="hover:text-white">Contacto</a>
           </div>
           <p className="text-[10px] text-zinc-700 font-mono italic">
             Powered by AI &bull; {new Date().getFullYear()}
           </p>
        </div>
      </footer>
    </main>
  )
}


