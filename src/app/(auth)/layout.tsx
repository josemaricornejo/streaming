import Link from "next/link"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* Columna Izquierda: Decorativa / Cinematográfica */}
      <div className="relative hidden md:flex flex-col justify-end p-10 text-white overflow-hidden">
        <div className="absolute inset-0 bg-zinc-900">
          {/* Aquí irá una imagen estática con next/image, de momento placeholder oscuro */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1485095329183-d0797bf1a2ba?q=80&w=2670&auto=format&fit=crop')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent md:to-background/20" />
        </div>
        
        <div className="relative z-10 flex items-center gap-2 mb-auto absolute top-10 left-10">
           {/* Logo AI Cinema */}
           <div className="h-8 w-8 bg-primary rounded-br-xl rounded-tl-xl" />
           <span className="font-bold text-xl tracking-tight">AI Cinema</span>
        </div>

        <div className="relative z-10">
          <blockquote className="space-y-2">
            <p className="text-lg">
              &ldquo;La nueva frontera del entretenimiento no se graba, se diseña. Unimos a los mejores directores digitales del mundo.&rdquo;
            </p>
            <footer className="text-sm border-l-2 border-primary pl-2 text-zinc-300">
              The Curation Team
            </footer>
          </blockquote>
        </div>
      </div>

      {/* Columna Derecha: Formularios */}
      <div className="flex flex-col justify-center items-center p-8 bg-background">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="md:hidden flex items-center justify-center gap-2 mb-8">
            <div className="h-6 w-6 bg-primary rounded-br-lg rounded-tl-lg" />
            <span className="font-bold text-xl tracking-tight">AI Cinema</span>
          </Link>
          
          {children}

          <p className="px-8 text-center text-sm text-muted-foreground mt-8">
            Al continuar, aceptas nuestros{" "}
            <Link href="/terms" className="underline underline-offset-4 hover:text-primary">
              Términos de servicio
            </Link>{" "}
            y{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">
              Política de privacidad
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
