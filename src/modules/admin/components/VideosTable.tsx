"use client"

import { useMemo, useState, useTransition } from "react"
import { Loader2, Trash2, CheckCircle2, AlertCircle, Info } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { hardDeleteAllVideos, softDeleteSelectedVideos, softDeleteVideo } from "@/modules/admin/actions"
import type { AdminVideoRow } from "@/modules/admin/queries"
import { cn } from "@/lib/utils"

interface Props {
  initialVideos: AdminVideoRow[]
}

export function VideosTable({ initialVideos }: Props) {
  const [videos, setVideos] = useState(initialVideos)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [dangerText, setDangerText] = useState("")
  const [isPending, startTransition] = useTransition()

  const allSelected = useMemo(
    () => videos.length > 0 && selectedIds.length === videos.length,
    [videos.length, selectedIds.length]
  )

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? [] : videos.map((video) => video.id))
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const handleDeleteOne = (id: string) => {
    startTransition(async () => {
      try {
        await softDeleteVideo(id)
        setVideos((prev) => prev.filter((video) => video.id !== id))
        setSelectedIds((prev) => prev.filter((item) => item !== id))
        toast.success("Video eliminado correctamente")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo eliminar el video")
      }
    })
  }

  const handleDeleteSelected = () => {
    startTransition(async () => {
      try {
        const ids = [...selectedIds]
        await softDeleteSelectedVideos(ids)
        setVideos((prev) => prev.filter((video) => !ids.includes(video.id)))
        setSelectedIds([])
        toast.success(`Se han eliminado ${ids.length} videos`)
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "No se pudo eliminar la selección")
      }
    })
  }

  const handleDeleteAll = () => {
    if (dangerText !== "BORRAR") return
    startTransition(async () => {
      try {
        await hardDeleteAllVideos(dangerText)
        setVideos([])
        setSelectedIds([])
        setDangerText("")
        toast.success("Todo el contenido ha sido eliminado")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Error crítico al borrar contenido")
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* ── Action Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-950/40 border border-zinc-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <AlertDialog>
            <AlertDialogTrigger
              disabled={!selectedIds.length || isPending}
              className="inline-flex h-9 items-center justify-center rounded-full bg-destructive px-4 py-2 text-sm font-bold uppercase tracking-tighter text-destructive-foreground shadow-sm transition-colors hover:bg-destructive/90 disabled:pointer-events-none disabled:opacity-50"
            >
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Eliminar seleccionados ({selectedIds.length})
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-950 border-zinc-900">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-white flex items-center gap-2">
                  <AlertCircle className="text-red-500 h-5 w-5" />
                  Confirmar borrado masivo
                </AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  Vas a eliminar <span className="text-white font-bold">{selectedIds.length}</span> videos. Esta acción utilizará el borrado lógico (soft delete).
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white">Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteSelected} className="bg-red-600 hover:bg-red-700 text-white">
                  Confirmar Eliminación
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <AlertDialog>
            <AlertDialogTrigger className="inline-flex h-9 items-center justify-center rounded-full border border-red-500/20 px-4 py-2 text-sm font-bold text-red-500/60 transition-all hover:bg-red-500/10 hover:text-red-500">
              Acción Crítica
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-950 border-red-900/50">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-red-500 flex items-center gap-2 uppercase font-black italic">
                  ⚠️ PELIGRO: BORRADO TOTAL
                </AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  Esto eliminará <span className="text-red-500 font-black">TODOS</span> los videos de la base de datos de forma permanente.
                  <br /><br />
                  Escribe <span className="text-white font-mono bg-zinc-900 px-2 py-1 rounded">BORRAR</span> para confirmar esta acción.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Input 
                value={dangerText} 
                onChange={(e) => setDangerText(e.target.value)} 
                placeholder="BORRAR" 
                className="bg-black border-zinc-800 text-center font-black tracking-widest uppercase focus:border-red-500"
              />
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white">Abortar</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDeleteAll} 
                  disabled={isPending || dangerText !== "BORRAR"}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  ELIMINAR TODO EL CONTENIDO
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-zinc-500">
          <Info className="h-3 w-3" />
          Registros totales: {videos.length}
        </div>
      </div>

      {/* ── Table Container ── */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/20 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-900/40 text-[10px] uppercase tracking-widest text-zinc-500">
                <th className="w-12 px-6 py-4">
                  <input 
                    type="checkbox" 
                    checked={allSelected} 
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-zinc-800 bg-black accent-primary focus:ring-0 cursor-pointer" 
                  />
                </th>
                <th className="px-6 py-4 font-bold">Preview</th>
                <th className="px-6 py-4 font-bold">Contenido</th>
                <th className="px-6 py-4 font-bold">Categoría</th>
                <th className="px-6 py-4 font-bold text-center">Rating</th>
                <th className="px-6 py-4 font-bold text-right">Fecha</th>
                <th className="px-6 py-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {videos.map((video) => (
                <tr 
                  key={video.id} 
                  className={cn(
                    "group transition-colors hover:bg-zinc-900/40",
                    selectedIds.includes(video.id) && "bg-primary/5 hover:bg-primary/10"
                  )}
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(video.id)}
                      onChange={() => toggleSelect(video.id)}
                      className="h-4 w-4 rounded border-zinc-800 bg-black accent-primary focus:ring-0 cursor-pointer"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="relative aspect-video w-24 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
                      {video.thumbnail_url ? (
                        <img 
                          src={video.thumbnail_url} 
                          alt={video.title} 
                          className="h-full w-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" 
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-zinc-900 text-zinc-700">?</div>
                      )}
                      <div className="absolute inset-0 ring-1 ring-inset ring-white/5" />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-black text-white group-hover:text-primary transition-colors line-clamp-1">{video.title}</span>
                      <span className="text-[10px] font-mono text-zinc-600">ID: {video.id.split('-')[0]}...</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center rounded-full bg-zinc-900 px-2.5 py-0.5 text-[10px] font-bold text-zinc-400 border border-zinc-800">
                      {video.category_name || "SIN CATEGORÍA"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="text-xs font-bold text-white">{video.rating_bayesian.toFixed(1)}</span>
                      <span className="text-[10px] font-mono text-zinc-600 lowercase">{video.rating_count} votos</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-tighter">
                      {new Date(video.created_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-all hover:bg-red-500/10 hover:text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </AlertDialogTrigger>
                        <AlertDialogContent className="bg-zinc-950 border-zinc-900">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-white">¿Eliminar video?</AlertDialogTitle>
                            <AlertDialogDescription className="text-zinc-400">
                              Esta acción moverá el video <span className="text-zinc-100 font-bold">"{video.title}"</span> a la papelera.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="bg-zinc-900 border-zinc-800 text-zinc-400">Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteOne(video.id)} className="bg-red-600 hover:bg-red-700 text-white">
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </td>
                </tr>
              ))}
              {videos.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="rounded-full bg-zinc-900/50 p-4 border border-zinc-800">
                        <Trash2 className="h-8 w-8 text-zinc-700" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-zinc-400">No hay contenido en el catálogo</p>
                        <p className="text-xs text-zinc-600">Importa tus primeras obras para empezar.</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
