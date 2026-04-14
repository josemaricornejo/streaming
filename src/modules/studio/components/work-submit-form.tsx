"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { submitWork } from "@/modules/studio/actions"
import type { Category } from "@/modules/studio/queries"
import { Button } from "@/components/ui/button"
import { Loader2, PlayCircle, Clock as ClockIcon } from "lucide-react"

interface VideoMetadata {
  provider: "youtube" | "vimeo"
  video_id: string
  title: string
  thumbnail_url: string
  duration_secs: number
}

// Esquema Zod basado en tu especificación:
const WorkSubmitSchema = z.object({
  title: z.string().min(2, "El título es demasiado corto.").max(100, "El título es demasiado largo."),
  description: z.string().min(10, "La sinopsis debe tener al menos 10 caracteres."),
  embed_url: z.string().url("Debe ser una URL válida.").regex(/(youtube\.com|youtu\.be|vimeo\.com)/, "Debe ser de Youtube o Vimeo."),
  release_year: z.coerce.number().min(2020, "Debe ser posterior a 2020").max(new Date().getFullYear() + 2),
  category_id: z.string().min(1, "Debes seleccionar una categoría."),
  tags: z.string().optional(),
})

type FormValues = z.infer<typeof WorkSubmitSchema>

interface Props {
  categories: Category[]
}

export function WorkSubmitForm({ categories }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [submitError, setSubmitError] = useState<string | null>(null)
  
  // -- Estado para la metadata automática --
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false)
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(WorkSubmitSchema),
    defaultValues: {
      title: "",
      description: "",
      embed_url: "",
      release_year: new Date().getFullYear(),
      category_id: "",
      tags: "",
    }
  })

  // Escuchamos cambios en la URL para disparar la extracción
  const urlValue = watch("embed_url")

  // Función para formatear segundos a MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleUrlBlur = async () => {
    if (!urlValue || errors.embed_url) return

    setIsFetchingMetadata(true)
    setMetadata(null)

    try {
      const res = await fetch("/api/video/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlValue })
      })
      
      if (res.ok) {
        const data = await res.json()
        setMetadata(data)
      }
    } catch (err) {
      console.error("Error fetching metadata:", err)
    } finally {
      setIsFetchingMetadata(false)
    }
  }

  const onSubmit = (data: FormValues) => {
    setSubmitError(null)

    // Detectamos proveedor por regex simple 
    startTransition(async () => {
      const payload = {
        ...data,
        embed_provider: metadata?.provider || (data.embed_url.includes("vimeo.com") ? "vimeo" : "youtube"),
        video_id: metadata?.video_id || "",
        thumbnail_url: metadata?.thumbnail_url || "",
        duration_secs: metadata?.duration_secs || 0,
        tags: (data.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
      }

      const res = await submitWork(payload)
      
      if (!res.success) {
        setSubmitError(res.error || "Ocurrió un error inesperado al guardar.")
      } else {
        router.push("/studio/success")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-zinc-950/40 p-6 sm:p-8 rounded-xl border border-zinc-800">
      
      {submitError && (
        <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-md">
          <p className="text-red-400 text-sm">{submitError}</p>
        </div>
      )}

      {/* --- INFOS BÁSICAS --- */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Título de la Obra</label>
          <input 
            {...register("title")}
            disabled={isPending}
            className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Ej. El Jardín de Neón"
          />
          {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Año de Producción</label>
          <input 
            type="number"
            {...register("release_year")}
            disabled={isPending}
            className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {errors.release_year && <p className="text-xs text-red-400 mt-1">{errors.release_year.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-zinc-300">Sinopsis del Director</label>
        <textarea 
          {...register("description")}
          disabled={isPending}
          className="w-full h-32 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
          placeholder="De qué trata tu cortometraje..."
        />
        {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description.message}</p>}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">URL del Vídeo</label>
          <input 
            {...register("embed_url")}
            onBlur={handleUrlBlur}
            disabled={isPending}
            className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="https://www.youtube.com/watch?v=..."
            title="Debes asegurarte de que el vídeo sea Público u Oculto."
          />
          {errors.embed_url && <p className="text-xs text-red-400 mt-1">{errors.embed_url.message}</p>}

          {/* --- PREVIEW DE METADATA --- */}
          {(isFetchingMetadata || metadata) && (
            <div className="mt-4 p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 animate-in fade-in slide-in-from-top-2">
              {isFetchingMetadata ? (
                <div className="flex items-center gap-3 text-zinc-500 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs font-mono">Extrayendo información de {urlValue.includes('vimeo') ? 'Vimeo' : 'YouTube'}...</span>
                </div>
              ) : metadata && (
                <div className="flex gap-4">
                  <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-md border border-zinc-700 bg-black">
                    <img 
                      src={metadata.thumbnail_url} 
                      alt="Preview" 
                      className="object-cover w-full h-full"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <PlayCircle className="h-6 w-6 text-white/80" />
                    </div>
                  </div>
                  <div className="flex flex-col justify-center gap-1 overflow-hidden">
                    <h4 className="text-[11px] font-bold text-zinc-200 uppercase tracking-tight truncate">
                      {metadata.title}
                    </h4>
                    <div className="flex items-center gap-1.5 text-zinc-500 font-mono text-[10px]">
                      <ClockIcon className="h-3 w-3" />
                      {formatDuration(metadata.duration_secs)}
                    </div>
                    <span className="text-[9px] text-zinc-600 font-mono uppercase mt-1">
                      ID: {metadata.video_id}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">Categoría</label>
          <select 
            {...register("category_id")}
            disabled={isPending}
            className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="" disabled>-- Selecciona un género --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.category_id && <p className="text-xs text-red-400 mt-1">{errors.category_id.message}</p>}
        </div>
      </div>

      {/* --- TAGS --- */}
      <div className="space-y-4 pt-4 border-t border-zinc-900/50">
        <div>
          <label className="text-sm font-medium text-zinc-300">Tags</label>
          <p className="text-[11px] text-zinc-500 mb-2 mt-1">Separados por coma.</p>
        </div>
        <input 
          {...register("tags")}
          disabled={isPending}
          className="w-full h-10 px-3 bg-zinc-900 border border-zinc-800 rounded-md text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="terror, thriller, animación"
        />
      </div>

      <div className="pt-6 border-t border-zinc-900/50 flex justify-end">
        <Button 
          type="submit" 
          disabled={isPending} 
          className="bg-primary text-black hover:bg-primary/90 font-bold px-8 h-12"
        >
          {isPending ? "Validando y Enviando..." : "Enviar a Curación"}
        </Button>
      </div>

    </form>
  )
}
