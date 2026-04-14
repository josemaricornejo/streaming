import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

type Props = {
  value:     number   // 0–10, accepts decimals
  maxStars?: number
  className?: string
  size?:     "sm" | "md"
}

export function StarRating({ value, maxStars = 10, className, size = "sm" }: Props) {
  const starSize = size === "sm" ? "h-3 w-3" : "h-4 w-4"

  return (
    <div className={cn("flex items-center gap-0.5", className)} role="img" aria-label={`${value} de ${maxStars} estrellas`}>
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled    = i < Math.floor(value)
        const partial   = !filled && i < value
        const fillPct   = partial ? Math.round((value % 1) * 100) : 0

        return (
          <span key={i} className="relative inline-block">
            {/* Estrella base (vacía) */}
            <Star className={cn(starSize, "text-zinc-700 fill-zinc-800")} />

            {/* Relleno real (amber) */}
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: filled ? "100%" : partial ? `${fillPct}%` : "0%" }}
            >
              <Star className={cn(starSize, "text-amber-400 fill-amber-400")} />
            </span>
          </span>
        )
      })}
    </div>
  )
}
