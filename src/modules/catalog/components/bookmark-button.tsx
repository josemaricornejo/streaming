"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BookmarkPlus, BookmarkCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toggleWatchlist } from "@/modules/catalog/actions"

interface Props {
  workId: string
  initialWatchlisted: boolean
  isLoggedIn: boolean
}

export function BookmarkButton({ workId, initialWatchlisted, isLoggedIn }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  // Usamos state simple para Optimistic UI directo con Rollback en caso de fallo.
  const [isWatchlisted, setIsWatchlisted] = useState(initialWatchlisted)

  const handleToggle = () => {
    if (!isLoggedIn) {
      router.push("/login")
      return
    }

    // Optimistic Toggle instantáneo
    const previousState = isWatchlisted
    setIsWatchlisted(!previousState)

    // Lanzamos la Server Action en background
    startTransition(async () => {
      const result = await toggleWatchlist(workId)
      
      if (!result.success) {
        // Rollback si la mutación en Supabase falló
        setIsWatchlisted(previousState)
        console.error("Error al guardar:", result.error)
      } else {
        setIsWatchlisted(result.isWatchlisted)
      }
    })
  }

  return (
    <Button 
      variant="outline" 
      onClick={handleToggle}
      disabled={isPending}
      className={`gap-2 border-zinc-800 bg-zinc-900/50 transition-colors ${
        isWatchlisted 
          ? "text-primary border-primary/50 hover:bg-zinc-900 hover:text-primary/80" 
          : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
      }`}
      aria-pressed={isWatchlisted}
    >
      {isWatchlisted ? (
        <><BookmarkCheck className="h-4 w-4" /> Guardado</>
      ) : (
        <><BookmarkPlus className="h-4 w-4" /> Guardar</>
      )}
    </Button>
  )
}
