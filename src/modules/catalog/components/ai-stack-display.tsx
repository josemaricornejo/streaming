import { Badge } from "@/components/ui/badge"

type Props = {
  tools: string[]
}

export function AiStackDisplay({ tools }: Props) {
  if (!tools || tools.length === 0) return null

  return (
    <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/30 p-5 backdrop-blur-sm">
      <h3 className="text-xs font-mono font-bold tracking-widest uppercase text-zinc-500">
        Tags del contenido
      </h3>
      <div className="flex flex-wrap gap-2">
        {tools.map((tool) => (
          <Badge
            key={tool}
            variant="outline"
            className="border-primary/40 bg-black/60 text-zinc-300 backdrop-blur-lg hover:border-primary hover:text-white transition-colors py-1.5 px-3 font-medium cursor-default shadow-[0_0_15px_rgba(251,191,36,0.05)] hover:shadow-[0_0_15px_rgba(251,191,36,0.15)]"
          >
            {tool}
          </Badge>
        ))}
      </div>
    </div>
  )
}
