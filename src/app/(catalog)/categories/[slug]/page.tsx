import { Metadata } from "next"
import { notFound } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { PosterCard } from "@/modules/catalog/components/poster-card"
import { getWorksByCategory, getCategoryBySlug } from "@/modules/catalog/queries"

interface CategoryPageProps {
  params: {
    slug: string
  }
  searchParams?: {
    sort?: "top" | "recent"
    duration?: "short" | "long"
    rating?: string
  }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug)
  
  if (!category) return {}

  return {
    title: `${category.name} — Cartelera`,
    description: `Explora los mejores cortometrajes y series de IA en la categoría ${category.name}.`,
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const supabase = createServerClient()
  const sort = searchParams?.sort === "top" ? "top" : "recent"
  const duration = searchParams?.duration === "short" || searchParams?.duration === "long" ? searchParams.duration : undefined
  const minRating = searchParams?.rating ? Number(searchParams.rating) : undefined

  const [category, works, { data: { user } }] = await Promise.all([
    getCategoryBySlug(params.slug),
    getWorksByCategory(params.slug, { sort, duration, minRating }),
    supabase.auth.getUser()
  ])

  // Obtener rol si hay usuario
  const { data: profile } = user 
    ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()
    : { data: null }
  
  const isAdmin = profile?.role === "admin"

  if (!category) {
    notFound()
  }

  return (
    <main className="min-h-screen pb-20">
      {/* ── Category Banner/Header ── */}
      <section className="border-b border-zinc-900 bg-zinc-950/30 py-12 sm:py-20">
        <div className="mx-auto max-w-full px-8 sm:px-12 lg:px-16 text-center sm:text-left">
          <div className="flex items-center gap-2 mb-4 justify-center sm:justify-start">
             <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
             <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">Categoría</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            {category.name} que pensamos que te gustarán
          </h1>
          <p className="mt-4 text-zinc-400 max-w-xl text-base leading-relaxed font-medium">
            Explora videos curados en la temática {category.name.toLowerCase()}, ordenados por mejor valoración.
          </p>
        </div>
      </section>

      {/* ── Grid de Contenido ── */}
      <section className="mx-auto max-w-full px-6 sm:px-12 py-12">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">{works.length} títulos disponibles</h2>
          <div className="h-px flex-1 bg-zinc-900/50 mx-6 hidden sm:block" />
        </div>

        {works.length === 0 ? (
          <div className="py-32 text-center rounded-lg border border-dashed border-zinc-800 bg-zinc-950/20">
            <p className="text-zinc-600 font-medium">Aún no hay obras aprobadas en esta categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 px-2 sm:px-0">
            {works.map((work) => (
              <PosterCard key={work.id} work={work} isAdmin={isAdmin} />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

