import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { getPendingWorks } from "@/modules/admin/queries"
import { ModerationList } from "@/modules/admin/components/ModerationList"
import { ShieldCheck } from "lucide-react"

export const metadata = {
  title: "Moderación — Admin Panel",
}

export default async function ModerationPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Verificar rol de admin (doble seguridad)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") {
    redirect("/403")
  }

  const pendingWorks = await getPendingWorks()

  return (
    <div className="min-h-screen bg-black pb-32 pt-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        
        {/* Header Admin */}
        <div className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
                <ShieldCheck className="h-6 w-6 text-primary" />
             </div>
             <div>
               <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">COLA DE MODERACIÓN</h1>
               <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest mt-1">
                 Acceso de Administrador • AI Cinema Governance
               </p>
             </div>
          </div>
          
          <div className="hidden sm:block">
             <div className="rounded-full border border-zinc-900 px-4 py-1.5 bg-zinc-950">
                <span className="text-[10px] font-black text-green-500 uppercase tracking-tighter">Sincronizado con Main Gallery</span>
             </div>
          </div>
        </div>

        {/* Listado dinámico */}
        <ModerationList initialWorks={pendingWorks} />

        {/* Footer informativo */}
        <div className="mt-16 p-8 rounded-3xl bg-zinc-950/20 border border-zinc-900">
           <p className="text-zinc-600 text-sm leading-relaxed text-center italic">
             Nota: Al aprobar una obra, se revalida automáticamente la caché de la Cartelera Principal. 
             La obra será visible para todos los usuarios en un máximo de 60 segundos.
           </p>
        </div>
      </div>
    </div>
  )
}
