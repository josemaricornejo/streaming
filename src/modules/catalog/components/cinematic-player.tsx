"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Play } from "lucide-react"

type Props = {
  videoId?: string
  provider?: string
  thumbnailUrl?: string
  className?: string
}

export function CinematicPlayer({ videoId, provider = "youtube", thumbnailUrl, className }: Props) {
  const [isPlaying, setIsPlaying] = useState(false)

  // El ID por defecto se usa solo si no hay data
  const id = videoId || "dQw4w9WgXcQ" 
  
  // Construcción de la URL segura de incrustación
  // rel=0: no muestra vídeos relacionados ajenos
  // modestbranding=1: oculta logos innecesarios
  // autoplay=1: lo activamos cuando el usuario pulsa en nuestra capa de cobertura
  const iframeSrc = provider === "youtube" 
    ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=0`
    : `https://player.vimeo.com/video/${id}?autoplay=1`

  if (!isPlaying) {
    return (
      <div 
        className={cn("relative w-full bg-zinc-950 flex justify-center group cursor-pointer overflow-hidden", className)}
        onClick={() => setIsPlaying(true)}
      >
        <div 
          className="relative w-full max-w-[2000px]"
          style={{ aspectRatio: "16 / 9" }}
        >
           {/* Thumbnail de fondo con efecto blur */}
           {thumbnailUrl && (
             <img 
               src={thumbnailUrl} 
               alt="Vista previa" 
               className="absolute inset-0 w-full h-full object-cover opacity-40 blur-[2px] scale-105 group-hover:scale-100 transition-transform duration-1000" 
             />
           )}
           
           {/* Capas estéticas */}
           <div className="absolute inset-0 z-10 bg-gradient-to-t from-black via-transparent to-black/40" />
           <div className="absolute inset-0 z-10 pointer-events-none film-grain opacity-20" />

           {/* Botón de Play Central */}
           <div className="absolute inset-0 z-20 flex items-center justify-center">
              <div className="h-20 w-20 sm:h-28 sm:w-28 rounded-full border border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-500 shadow-2xl">
                 <Play className="h-8 w-8 sm:h-12 sm:w-12 text-white fill-white group-hover:text-black group-hover:fill-black transition-colors ml-1" />
              </div>
           </div>

           {/* Texto "Iniciar Proyección" */}
           <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.3em]">Iniciar Proyección</span>
           </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("relative w-full bg-black flex justify-center", className)}>
      <div 
        className="relative w-full max-w-[2000px]"
        style={{ aspectRatio: "16 / 9" }}
      >
        <div className="absolute inset-0 bg-zinc-950 animate-pulse -z-10" />
        
        <iframe
          src={iframeSrc}
          className="absolute top-0 left-0 w-full h-full border-0 outline-none z-10"
          title="Reproductor Cinematográfico"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />

        {/* Viñeta estética sobre el iframe (ignore-pointer) */}
        <div 
          className="pointer-events-none absolute inset-0 z-20"
          style={{
             boxShadow: "inset 0 0 120px rgba(0,0,0,0.9)"
          }}
        />
      </div>
    </div>
  )
}
