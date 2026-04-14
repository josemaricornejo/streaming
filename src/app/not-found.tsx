import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "404 — Escena eliminada | AI Cinema",
  description: "La página que buscas no existe o ha sido eliminada del montaje final.",
}

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-black flex flex-col items-center justify-center overflow-hidden px-6">

      {/* ── Grano de película animado ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* ── Viñeta lateral ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* ── Líneas de CRT / proyector ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)",
        }}
      />

      {/* ── Contenido ── */}
      <div className="relative z-10 flex flex-col items-center text-center gap-8 max-w-lg">

        {/* Perforación de película */}
        <div className="flex items-center gap-3 mb-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-4 w-2.5 rounded-sm border border-zinc-700 bg-zinc-900"
            />
          ))}
          <div className="mx-2 h-10 w-16 rounded-sm border border-zinc-700 bg-zinc-900 flex items-center justify-center">
            <span className="font-mono text-[10px] text-zinc-600">CORTE</span>
          </div>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-4 w-2.5 rounded-sm border border-zinc-700 bg-zinc-900"
            />
          ))}
        </div>

        {/* Número de error estilizado */}
        <div className="relative select-none">
          <p
            className="text-[10rem] sm:text-[14rem] font-black leading-none tracking-tighter text-white/5 select-none"
            aria-hidden
          >
            404
          </p>
          <p className="absolute inset-0 flex items-center justify-center font-mono text-sm tracking-[0.5em] text-zinc-500 uppercase">
            FOTOGRAMA PERDIDO
          </p>
        </div>

        {/* Título y descripción */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Esta escena fue eliminada
            <br />
            del montaje final
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
            El director decidió que esta página no encajaba en la narrativa. 
            Puede que el enlace esté roto, o que el contenido haya sido retirado.
          </p>
        </div>

        {/* Separador de clapperboard */}
        <div className="w-full max-w-xs border-t border-zinc-800 relative">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black px-3 font-mono text-[10px] text-zinc-600 tracking-widest uppercase">
            Take 1 — Scene 404
          </span>
        </div>

        {/* CTA */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-none border border-white/20 bg-white/5 px-8 py-3 text-sm font-medium tracking-widest uppercase text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/40"
        >
          <span
            className="block w-0 overflow-hidden transition-all duration-300 group-hover:w-4"
            aria-hidden
          >
            ←
          </span>
          Volver a la Cartelera
        </Link>

        {/* Crédito de pie */}
        <p className="font-mono text-[10px] text-zinc-700 tracking-widest uppercase">
          AI Cinema · {new Date().getFullYear()} · Error de continuidad
        </p>
      </div>
    </div>
  )
}
