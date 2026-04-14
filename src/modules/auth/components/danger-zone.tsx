"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Trash2, Loader2 } from "lucide-react"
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
import { deleteAccountAction } from "@/modules/auth/settings-actions"

export function DangerZone() {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)
  const router = useRouter()

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteAccountAction()
      if (result?.error) {
        setError(result.error)
      } else {
        router.push("/")
      }
    })
  }

  return (
    <div className="rounded-lg border border-rose-900/50 bg-rose-950/10 p-6 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-rose-400">Zona de peligro</h3>
        <p className="text-xs text-zinc-500 mt-1">
          Estas acciones son irreversibles. Procede con cuidado.
        </p>
      </div>

      {error && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      <div className="flex items-center justify-between py-2 border-t border-rose-900/30">
        <div>
          <p className="text-sm font-medium">Eliminar cuenta</p>
          <p className="text-xs text-zinc-500">
            Tu perfil, obras y reseñas serán eliminados permanentemente.
          </p>
        </div>

        <AlertDialog>
          {/* Trigger using base-ui pattern (no asChild) */}
          <AlertDialogTrigger
            className="inline-flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-destructive/90 disabled:opacity-50"
            disabled={isPending}
          >
            <Trash2 className="h-4 w-4" />
            Eliminar
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-zinc-900 border-zinc-800 max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar cuenta definitivamente?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. Tu perfil, historial de votaciones, 
                obra y lista de seguimiento serán borrados permanentemente del sistema.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="bg-transparent border-0">
              <AlertDialogCancel className="bg-transparent border-zinc-700">
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                disabled={isPending}
                className="bg-red-700 hover:bg-red-600 text-white"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sí, eliminar mi cuenta
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

