"use client"

import * as React from "react"
import { Trash2, AlertTriangle, MoreVertical, X } from "lucide-react"
import { softDeleteVideo } from "@/modules/admin/actions"
import { toast } from "sonner"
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

interface QuickCurationMenuProps {
  workId: string
  workTitle: string
}

export function QuickCurationMenu({ workId, workTitle }: QuickCurationMenuProps) {
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      const result = await softDeleteVideo(workId)
      if (result.success) {
        toast.success(`"${workTitle}" eliminado del catálogo`)
        setOpen(false)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al eliminar")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="absolute top-2 right-2 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          render={
            <button 
              onClick={(e) => e.stopPropagation()}
              className="h-8 w-8 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-red-600 hover:border-red-500 transition-all shadow-lg"
              title="Eliminar de la aplicación"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          }
        />
        <AlertDialogContent 
          className="bg-zinc-950 border-zinc-800 text-white"
          onClick={(e) => e.stopPropagation()}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-500 uppercase font-black italic tracking-tighter">
              <AlertTriangle className="h-5 w-5" /> Confirmar eliminación
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400 font-medium">
              ¿Estás seguro de que deseas eliminar <span className="text-white font-bold">"{workTitle}"</span> del catálogo público?
              <br /><br />
              El video dejará de ser visible para todos los usuarios. Esta acción se puede revertir desde el panel de administración si es necesario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800 uppercase font-bold tracking-widest text-[10px]">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault()
                handleDelete()
              }}
              disabled={isDeleting}
              className="bg-red-600 text-white hover:bg-red-700 uppercase font-bold tracking-widest text-[10px]"
            >
              {isDeleting ? "Eliminando..." : "Eliminar video"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
