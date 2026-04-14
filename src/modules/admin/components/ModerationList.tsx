"use client"

import { useState, useTransition } from "react"
import { Check, X, Loader2, ExternalLink } from "lucide-react"
import { approveWork, rejectWork } from "../actions"
import type { PendingWork } from "../queries"

interface Props {
  initialWorks: PendingWork[]
}

export function ModerationList({ initialWorks }: Props) {
  const [works, setWorks] = useState(initialWorks)
  const [, startTransition] = useTransition()
  const [processingId, setProcessingId] = useState<string | null>(null)

  const handleApprove = (id: string) => {
    setProcessingId(id)
    startTransition(async () => {
      try {
        await approveWork(id)
        setWorks(prev => prev.filter(w => w.id !== id))
      } catch {
        alert("Error al aprobar la obra")
      } finally {
        setProcessingId(null)
      }
    })
  }

  const handleReject = (id: string) => {
    if (!confirm("¿Seguro que deseas rechazar esta obra?")) return
    
    setProcessingId(id)
    startTransition(async () => {
      try {
        await rejectWork(id)
        setWorks(prev => prev.filter(w => w.id !== id))
      } catch {
        alert("Error al rechazar la obra")
      } finally {
        setProcessingId(null)
      }
    })
  }

  if (works.length === 0) {
    return (
      <div className="py-20 text-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-950/20">
        <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest">
          Cola de moderación vacía
        </p>
        <p className="text-zinc-600 text-xs mt-2">No hay obras pendientes de revisión en este momento.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      {works.map((work) => (
        <div 
          key={work.id} 
          className="group relative flex flex-col md:flex-row gap-6 p-6 rounded-3xl border border-zinc-900 bg-zinc-950/40 hover:bg-zinc-950/60 transition-all"
        >
          {/* Miniatura */}
          <div className="relative aspect-video w-full md:w-64 shrink-0 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <img 
              src={work.thumbnail_url} 
              alt={work.title} 
              className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>

          {/* Info */}
          <div className="flex-1 flex flex-col justify-between py-1">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-primary/20">
                  {work.category.name}
                </span>
                <span className="text-zinc-600 text-[10px] font-mono" suppressHydrationWarning>
                  {new Date(work.created_at).toLocaleString()}
                </span>
              </div>
              <h3 className="text-xl font-black text-white leading-tight mb-2 group-hover:text-primary transition-colors">
                {work.title}
              </h3>
              <p className="text-zinc-500 text-sm">
                Enviado por: <span className="text-zinc-300 font-bold">{work.creator.display_name}</span> 
                <span className="text-zinc-600 ml-1 italic">(@{work.creator.username})</span>
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button 
                onClick={() => handleApprove(work.id)}
                disabled={processingId === work.id}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-green-500 py-3 text-xs font-black text-black transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
              >
                {processingId === work.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                APROBAR OBRA
              </button>
              
              <button 
                onClick={() => handleReject(work.id)}
                disabled={processingId === work.id}
                className="flex items-center justify-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-6 py-3 text-xs font-bold text-red-500 transition-colors hover:bg-red-500/10 hover:border-red-500/20 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                RECHAZAR
              </button>

              <a 
                href={`/works/${work.id}`} 
                target="_blank" 
                className="flex items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 p-3 text-zinc-500 hover:text-white transition-colors"
                title="Previsualizar"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
