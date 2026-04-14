import Link from "next/link"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "403 — Acceso Denegado | AI Cinema",
  description: "No tienes los permisos necesarios para acceder a esta área de la plataforma.",
}

export default function ForbiddenPage() {
  return (
    <div className="relative min-h-screen bg-black flex flex-col items-center justify-center overflow-hidden px-6">

      {/* ── Fondo: luz de proyector roja ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 55% at 50% 45%, rgba(180,0,0,0.12) 0%, transparent 70%), radial-gradient(ellipse 100% 100% at 50% 50%, transparent 30%, rgba(0,0,0,0.98) 100%)",
        }}
      />

      {/* ── Grano de película ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      {/* ── Líneas de escaneo ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,1) 2px, rgba(255,255,255,1) 3px)",
        }}
      />

      {/* ── Contenido ── */}
      <div className="relative z-10 flex flex-col items-center text-center gap-8 max-w-lg">

        {/* Icono de acceso — Cámara con cerrojo */}
        <div className="relative mb-2">
          <svg
            width="80" height="80" viewBox="0 0 80 80"
            fill="none" xmlns="http://www.w3.org/2000/svg"
            aria-hidden
          >
            {/* Cuerpo cámara */}
            <rect x="8"  y="28" width="64" height="42" rx="6" fill="#1a1a1a" stroke="#3f3f3f" strokeWidth="1.5"/>
            {/* Lente */}
            <circle cx="40" cy="49" r="14" fill="#0d0d0d" stroke="#3f3f3f" strokeWidth="1.5"/>
            <circle cx="40" cy="49" r="8"  fill="#1a1a1a" stroke="#ef4444" strokeWidth="1"/>
            <circle cx="40" cy="49" r="3"  fill="#ef4444" opacity="0.6"/>
            {/* Visor / Top */}
            <rect x="28" y="20" width="24" height="10" rx="3" fill="#1a1a1a" stroke="#3f3f3f" strokeWidth="1.5"/>
            {/* Cerrojo  */}
            <rect x="54" y="10" width="18" height="14" rx="3" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1"/>
            <path d="M58 10 V7 a5 5 0 0 1 10 0 V10" stroke="#ef4444" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
            <circle cx="63" cy="17" r="2" fill="#fca5a5"/>
          </svg>
        </div>

        {/* Número de error */}
        <div className="relative select-none">
          <p
            className="text-[10rem] sm:text-[14rem] font-black leading-none tracking-tighter"
            aria-hidden
            style={{ color: "rgba(239,68,68,0.07)" }}
          >
            403
          </p>
          <p className="absolute inset-0 flex items-center justify-center font-mono text-sm tracking-[0.5em] text-red-900/80 uppercase">
            ACCESO DENEGADO
          </p>
        </div>

        {/* Cinta de aviso */}
        <div
          className="w-full py-2 font-mono text-xs tracking-widest uppercase text-black font-semibold"
          style={{
            background:
              "repeating-linear-gradient(-45deg, #ef4444 0px, #ef4444 12px, #1a1a1a 12px, #1a1a1a 24px)",
          }}
          aria-hidden
        />

        {/* Texto principal */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Esta área es de
            <br />
            acceso restringido
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
            No tienes los permisos necesarios para entrar aquí. 
            Si crees que es un error, contacta con la dirección de la plataforma.
          </p>
        </div>

        {/* Cinta de aviso inferior */}
        <div
          className="w-full py-2"
          style={{
            background:
              "repeating-linear-gradient(-45deg, #ef4444 0px, #ef4444 12px, #1a1a1a 12px, #1a1a1a 24px)",
          }}
          aria-hidden
        />

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-none border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium tracking-widest uppercase text-white backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/40"
          >
            Cartelera
          </Link>
          <Link
            href="/login"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-none border border-red-800/50 bg-red-950/30 px-6 py-3 text-sm font-medium tracking-widest uppercase text-red-300 backdrop-blur-sm transition-all hover:bg-red-950/50 hover:border-red-700"
          >
            Iniciar sesión
          </Link>
        </div>

        {/* Crédito de pie */}
        <p className="font-mono text-[10px] text-zinc-700 tracking-widest uppercase">
          AI Cinema · Seguridad · Zona Restringida
        </p>
      </div>
    </div>
  )
}
