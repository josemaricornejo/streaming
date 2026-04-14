import Link from "next/link"
import { CheckCircle } from "lucide-react"

export default function SubmitSuccessPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        
        <div className="flex justify-center mb-8">
          <CheckCircle className="h-20 w-20 text-primary" />
        </div>

        <h1 className="text-3xl font-black text-white">Obra Enviada con Éxito</h1>
        
        <p className="text-zinc-400 text-sm leading-relaxed">
          Tu cortometraje ha sido guardado en nuestra bóveda y se encuentra bajo el estado <span className="font-mono text-zinc-300">pending</span>. Nuestros curadores la revisarán pronto para asegurar que cumple con los estándares cinematográficos antes de ver la luz en la cartelera.
        </p>

        <div className="pt-8 flex flex-col gap-3">
          <Link 
            href="/studio/submit" 
            className="flex items-center justify-center w-full h-12 rounded-md bg-zinc-900 border border-zinc-800 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
          >
            Subir otra obra
          </Link>
          <Link 
            href="/" 
            className="flex items-center justify-center w-full h-12 rounded-md bg-transparent text-sm font-medium text-zinc-500 hover:text-white transition-colors"
          >
            Volver a la Cartelera
          </Link>
        </div>

      </div>
    </main>
  )
}
