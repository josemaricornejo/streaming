"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Youtube, Plus, AlertCircle, CheckCircle2, XCircle, Timer, BarChart3, Database } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog"
import type { AdminCategoryOption } from "@/modules/admin/queries"
import { createBulkImportJob, getBulkImportJobStatus, processBulkImportJob } from "@/modules/admin/actions"
import type { BulkImportJob } from "@/types/supabase"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

interface Props {
  categories: AdminCategoryOption[]
}

export function BulkImportDialog({ categories }: Props) {
  const router = useRouter()
  const [urlsText, setUrlsText] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const [job, setJob] = useState<BulkImportJob | null>(null)
  const [isStarting, setIsStarting] = useState(false)
  const [completedToastShown, setCompletedToastShown] = useState(false)

  // Polling del estado del job
  useEffect(() => {
    if (!activeJobId) return

    const poll = async () => {
      try {
        const updatedJob = await getBulkImportJobStatus(activeJobId)
        setJob(updatedJob)

        if (updatedJob.status === "completed" || updatedJob.status === "failed") {
          if (updatedJob.status === "completed" && !completedToastShown) {
            toast.success("Importación masiva completada")
            setCompletedToastShown(true)
            router.refresh()
          }
          // No limpiamos el jobId para permitir ver el resumen final
        }
      } catch (err) {
        console.error("Error polling job status:", err)
      }
    }

    const interval = setInterval(poll, 2000)
    poll() // Carga inicial

    return () => clearInterval(interval)
  }, [activeJobId, completedToastShown, router])

  const handleStartImport = async () => {
    if (!urlsText.trim()) return

    setIsStarting(true)
    try {
      const { jobId } = await createBulkImportJob(urlsText)
      setActiveJobId(jobId)
      // Disparamos el procesamiento en el servidor (no bloqueamos la UI)
      processBulkImportJob(jobId).catch(console.error)
      toast.info("Importación iniciada. Puedes seguir trabajando.")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al iniciar el job")
    } finally {
      setIsStarting(false)
    }
  }

  const reset = () => {
    setActiveJobId(null)
    setJob(null)
    setUrlsText("")
    setCompletedToastShown(false)
  }

  const progress = job ? Math.round((job.processed_urls / job.total_urls) * 100) : 0

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open)
      if (!open && job?.status === "completed") reset()
    }}>
      <AlertDialogTrigger className="inline-flex items-center justify-center rounded-full bg-primary px-6 h-10 text-sm font-black uppercase tracking-tighter text-primary-foreground transition-transform hover:scale-105 disabled:pointer-events-none disabled:opacity-50">
        <Plus className="mr-2 h-4 w-4" />
        Importación Masiva
      </AlertDialogTrigger>
      
      <AlertDialogContent className="w-full max-w-2xl bg-zinc-950 border-zinc-900 shadow-2xl p-0 flex flex-col overflow-hidden">
        <AlertDialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-4 mb-4">
             <div className="rounded-2xl bg-red-500/10 p-3 ring-1 ring-red-500/20">
               <Youtube className="h-6 w-6 text-red-500" />
             </div>
             <div>
               <AlertDialogTitle className="text-3xl font-black text-white uppercase italic tracking-tighter">
                 Bulk <span className="text-primary">Import</span>
               </AlertDialogTitle>
               <AlertDialogDescription className="text-zinc-500 text-xs font-medium uppercase tracking-widest mt-0.5">
                 {activeJobId ? "Procesando importación en segundo plano" : "Importa múltiples videos de YouTube rápidamente"}
               </AlertDialogDescription>
             </div>
          </div>
        </AlertDialogHeader>

        <div className="px-8 py-4">
          {!activeJobId ? (
            <div className="space-y-6">
              <div className="space-y-2">
                 <div className="flex items-center justify-between mb-1 px-1">
                   <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">YouTube URLs</label>
                   <span className="text-[10px] font-bold text-zinc-600">Detección automática de categoría</span>
                 </div>
                 <Textarea
                   value={urlsText}
                   onChange={(e) => setUrlsText(e.target.value)}
                   className="min-h-[240px] bg-black border-zinc-900 text-zinc-300 focus:ring-1 focus:ring-primary/50 transition-all font-mono text-xs leading-relaxed rounded-2xl p-4 resize-none"
                   placeholder={"https://youtube.com/watch?v=xxx\nhttps://youtube.com/watch?v=yyy"}
                 />
              </div>
            </div>
          ) : (
            <div className="space-y-8 py-4">
              {/* Progress Summary */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-tighter">
                  <div className="flex items-center gap-2 text-primary">
                    <Loader2 className={cn("h-3 w-3 animate-spin", job?.status !== "processing" && "hidden")} />
                    <span>Progreso: {progress}%</span>
                  </div>
                  <span className="text-zinc-500">{job?.processed_urls} de {job?.total_urls} URLs</span>
                </div>
                <Progress value={progress} className="h-2 bg-zinc-900 border border-zinc-900/50" color="primary" />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl bg-zinc-900/50 border border-zinc-900 p-4 flex flex-col items-center justify-center gap-1 group transition-colors hover:border-emerald-500/20">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 mb-1" />
                  <span className="text-xl font-black text-white tracking-tighter">{job?.created_count || 0}</span>
                  <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Creados</span>
                </div>
                <div className="rounded-2xl bg-zinc-900/50 border border-zinc-900 p-4 flex flex-col items-center justify-center gap-1 group transition-colors hover:border-amber-500/20">
                  <Database className="h-4 w-4 text-amber-500 mb-1" />
                  <span className="text-xl font-black text-white tracking-tighter">{job?.skipped_count || 0}</span>
                  <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Omitidos</span>
                </div>
                <div className="rounded-2xl bg-zinc-900/50 border border-zinc-900 p-4 flex flex-col items-center justify-center gap-1 group transition-colors hover:border-red-500/20">
                  <XCircle className="h-4 w-4 text-red-500 mb-1" />
                  <span className="text-xl font-black text-white tracking-tighter">{job?.failed_count || 0}</span>
                  <span className="text-[9px] font-black uppercase text-zinc-500 tracking-widest">Fallidos</span>
                </div>
              </div>

              {/* Metadata */}
              <div className="flex items-center justify-between rounded-xl bg-zinc-900/30 border border-zinc-900/50 px-4 py-3">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Timer className="h-3 w-3 text-zinc-500" />
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Estado: {job?.status}</span>
                  </div>
                </div>
                {job?.status === "completed" && (
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle2 className="h-3 w-3" /> Finalizado
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <AlertDialogFooter className="p-8 bg-zinc-950/50 border-t border-zinc-900/50 mt-4">
          {!activeJobId ? (
            <>
              <AlertDialogCancel onClick={reset} className="rounded-full bg-transparent border-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-900 h-11 px-8">
                Cancelar
              </AlertDialogCancel>
              <Button
                disabled={isStarting || !urlsText.trim()}
                onClick={handleStartImport}
                className="rounded-full bg-primary font-black uppercase tracking-tighter text-white hover:bg-primary/90 h-11 px-10 transition-all shadow-lg shadow-primary/20"
              >
                {isStarting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart3 className="mr-2 h-4 w-4" />}
                Iniciar Importación
              </Button>
            </>
          ) : (
            <Button
              onClick={() => {
                if (job?.status === "completed" || job?.status === "failed") reset()
                setIsOpen(false)
              }}
              className="w-full rounded-xl bg-zinc-900 font-black uppercase tracking-tighter text-white hover:bg-zinc-800 h-12"
            >
              {job?.status === "completed" ? "Cerrar y Ver Videos" : "Seguir trabajando en segundo plano"}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

