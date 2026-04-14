import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { getCategories } from "@/modules/studio/queries"
import { WorkSubmitForm } from "@/modules/studio/components/work-submit-form"

export const metadata = {
  title: "Publicar video — Creator Studio",
  description: "Publica tu video de YouTube para revisión y curación.",
}

export default async function SubmitWorkPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Carga de taxonomías para el formulario
  const categories = await getCategories()

  return (
    <main className="min-h-screen bg-black pb-32">
      
      {/* ── Studio Brand Header ── */}
      <header className="sticky top-0 z-50 border-b border-zinc-900 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 bg-primary rounded-sm rotate-45" />
            <h1 className="font-black text-lg uppercase tracking-wider text-white">
              Creator<span className="text-primary">Studio</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden sm:block h-2 w-2 rounded-full bg-green-500 animate-pulse" />
             <span className="font-mono text-[9px] text-zinc-500 tracking-tighter">SERVER: CLOUD_DEPLOY_V1</span>
          </div>
        </div>
      </header>

      {/* ── Main Canvas ── */}
      <div className="mx-auto max-w-5xl px-6 mt-16">
        <div className="mb-12 text-center sm:text-left">
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
            REGISTRA TU PRODUCCIÓN
          </h2>
          <p className="text-zinc-500 text-base max-w-2xl leading-relaxed">
            Completa la ficha técnica del video. El sistema extraerá metadatos de YouTube
            y lo enviará al flujo de curación.
          </p>
        </div>

        {/* El nuevo formulario profesional */}
        <div className="relative group">
           {/* Glow Effect */}
           <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/10 to-primary/0 rounded-2xl blur-xl opacity-50 transition duration-1000 group-hover:opacity-100 pointer-events-none" />
           <WorkSubmitForm categories={categories} />
        </div>
      </div>
    </main>
  )
}
