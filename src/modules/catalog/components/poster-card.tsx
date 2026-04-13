import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import type { CatalogWork } from "@/types/supabase"

type Props = {
  work:      CatalogWork
  priority?: boolean   // true para los primeros posters (LCP)
  className?: string
}

export function PosterCard({ work, priority = false, className }: Props) {
  const durationMins = work.duration ? Math.round(work.duration / 60) : (work.duration_secs ? Math.round(work.duration_secs / 60) : 0)

  return (
    <Link
      href={`/works/${work.slug}`}
      className={cn("group relative block w-full transition-transform duration-300 hover:z-40", className)}
      aria-label={`Ver ${work.title}`}
    >
      {/* Ratio: 2:3 móvil, 16:9 desde sm. relative + aspect-ratio da altura estable para next/image fill. */}
      <div
        className={cn(
          "relative isolate w-full overflow-hidden rounded-lg bg-zinc-900 shadow-lg transition-transform duration-300",
          "group-hover:scale-105 group-hover:shadow-2xl ring-0 group-hover:ring-2 ring-white/10",
          "aspect-poster sm:aspect-video"
        )}
      >
        {work.thumbnail_url ? (
          <Image
            src={work.thumbnail_url}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover"
            priority={priority}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-800 text-zinc-600 font-mono text-xs uppercase tracking-tighter italic">
            No Projection
          </div>
        )}

        {/* ── Capa de diseño permanente (Sutil degradado inferior) ────────── */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

        {/* ── Info en Hover (Solo gradiente) ────────────── */}
        <div
          className={cn(
            "absolute inset-0 z-30 transition-opacity duration-300",
            "bg-gradient-to-t from-black/60 via-transparent to-transparent",
            "opacity-0 group-hover:opacity-100",
          )}
        />
      </div>

      {/* Título y Metadata con ALTURA FIJA PARA SIEMPRE (Simetría Absoluta) */}
       <div className="mt-4 text-left flex flex-col justify-between h-20 sm:h-24 px-1">
         <div className="overflow-hidden">
           <h3 className="line-clamp-2 text-sm sm:text-base font-bold text-white tracking-tight uppercase group-hover:text-primary transition-colors leading-tight">
             {work.title}
           </h3>
         </div>
         <div className="flex items-center">
            <p className="line-clamp-1 text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">
              {work.category_name || "General"} &bull; {durationMins} MIN
            </p>
         </div>
       </div>
    </Link>
  )
}

