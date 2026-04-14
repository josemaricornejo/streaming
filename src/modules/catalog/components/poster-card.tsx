import Link from "next/link"
import Image from "next/image"
import { cn } from "@/lib/utils"
import type { CatalogWork } from "@/types/supabase"
import { QuickCurationMenu } from "./quick-curation-menu"

type Props = {
  work:      CatalogWork
  priority?: boolean   // true para los primeros posters (LCP)
  className?: string
  isAdmin?:  boolean
}

export function PosterCard({ work, priority = false, className, isAdmin }: Props) {
  const durationMins = work.duration ? Math.round(work.duration / 60) : (work.duration_secs ? Math.round(work.duration_secs / 60) : 0)
  const rating = work.rating_avg ? work.rating_avg.toFixed(1) : "N/A"

  return (
    <div className={cn("group relative w-full", className)}>
      {/* Menu de curación rápida para administradores */}
      {isAdmin && <QuickCurationMenu workId={work.id} workTitle={work.title} />}

      <Link
        href={`/works/${work.slug}`}
        className="block w-full overflow-hidden rounded-[4px] bg-zinc-900 transition-all duration-300 group-hover:ring-2 group-hover:ring-white/40 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
        aria-label={`Ver ${work.title}`}
      >
        <div className="relative aspect-poster sm:aspect-video w-full overflow-hidden">
          <Image
            src={work.thumbnail_url || ""}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover saturate-[1.15] transition-transform duration-500 group-hover:scale-105"
            priority={priority}
          />
          
          {/* Overlay gradiente sutil siempre visible en la parte inferior */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />

          {/* Información en el HOVER (Estilo Prime Video) */}
          <div className="absolute inset-0 flex flex-col justify-end p-2.5 sm:p-4 opacity-0 transition-all duration-300 group-hover:opacity-100 bg-black/20 backdrop-blur-[2px]">
            <div className="transform translate-y-2 transition-transform duration-300 group-hover:translate-y-0">
              <h3 className="line-clamp-2 text-[12px] sm:text-[14px] font-black uppercase leading-[1.1] tracking-tighter text-white drop-shadow-md">
                {work.title}
              </h3>
              <div className="mt-1 flex items-center gap-2 text-[9px] font-bold text-zinc-300 uppercase tracking-widest">
                <span className="text-primary">★ {rating}</span>
                <span>•</span>
                <span>{work.category_name || "Cine IA"}</span>
                <span>•</span>
                <span>{durationMins} MIN</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  )
}


