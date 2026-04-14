"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { submitRating } from "@/modules/catalog/actions"

interface Props {
  workId: string
  initialRating: number
  isLoggedIn: boolean
}

export function InteractiveRating({ workId, initialRating, isLoggedIn }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  
  const [rating, setRating] = useState(initialRating)
  const [hoverValue, setHoverValue] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)

  const handleStarClick = (selectedRating: number) => {
    if (!isLoggedIn) {
      router.push("/login")
      return
    }

    if (isPending) return

    setRating(selectedRating)
    setFeedback("Guardando...")

    startTransition(async () => {
      const result = await submitRating(workId, selectedRating)
      
      if (!result.success) {
        setRating(initialRating) // Rollback
        setFeedback("Error al guardar.")
      } else {
        setFeedback("¡Gracias por valorar!")
        // Borrar el mensaje después de unos segundos
        setTimeout(() => setFeedback(null), 3000)
      }
    })
  }

  // Las estrellas se rellenan basadas en el hover actual, o si no hay hover, basado en el rating fijado.
  const displayValue = hoverValue > 0 ? hoverValue : rating

  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        className="flex items-center gap-1.5" 
        onMouseLeave={() => setHoverValue(0)}
        role="group"
        aria-label="Valora este video del 1 al 10"
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((starIdx) => {
          const filled = starIdx <= displayValue
          
          return (
            <button
              key={starIdx}
              type="button"
              disabled={isPending}
              onClick={() => handleStarClick(starIdx)}
              onMouseEnter={() => setHoverValue(starIdx)}
              className="relative p-1 transition-transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
              aria-label={`Puntuar con ${starIdx} puntos`}
            >
              <Star 
                className={cn(
                  "h-7 w-7 transition-colors duration-200", 
                  filled ? "text-amber-400 fill-amber-400" : "text-zinc-700 fill-transparent"
                )} 
              />
            </button>
          )
        })}
      </div>
      
      {/* Mensaje de feedback de estado */}
      <div className="h-4 flex items-center justify-center">
        {feedback && (
          <span className={cn(
            "text-xs font-mono tracking-wider animate-in fade-in slide-in-from-bottom-1",
            feedback.includes("Error") ? "text-red-400" : "text-zinc-400"
          )}>
            {feedback}
          </span>
        )}
      </div>
    </div>
  )
}
