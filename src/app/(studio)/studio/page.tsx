import Link from "next/link"
import { redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { getMyWorks, type MyWork } from "@/modules/studio/queries"
import { PlusCircle, Clock, CheckCircle, XCircle, LayoutGrid } from "lucide-react"

export const metadata = {
  title: "Dashboard — Creator Studio",
}

export default async function StudioDashboard() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const works = await getMyWorks()

  return (
    <div className="min-h-screen bg-black pb-20 pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        
        {/* ── Header Dashboard ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white mb-2">MI ESTUDIO</h1>
            <p className="text-zinc-500 text-sm max-w-md uppercase tracking-wider font-mono">
              Panel de gestión de videos y estado de curación.
            </p>
          </div>
          <Link 
            href="/studio/submit" 
            className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-black transition-transform hover:scale-105 active:scale-95"
          >
            <PlusCircle className="h-4 w-4" />
            NUEVO VIDEO
          </Link>
        </div>

        {/* ── Estadísticas rápidas ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
           <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
              <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block mb-1">Total videos</span>
              <span className="text-2xl font-black text-white">{works.length}</span>
           </div>
           <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
              <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block mb-1">Aprobadas</span>
              <span className="text-2xl font-black text-green-500">{works.filter(w => w.status === 'approved').length}</span>
           </div>
           <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
              <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block mb-1">Pendientes</span>
              <span className="text-2xl font-black text-amber-500">{works.filter(w => w.status === 'pending').length}</span>
           </div>
           <div className="rounded-2xl border border-zinc-900 bg-zinc-950/50 p-6">
              <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest block mb-1">Reputación</span>
              <span className="text-2xl font-black text-zinc-300">Nivel 1</span>
           </div>
        </div>

        {/* ── Listado de Obras ── */}
        <div className="rounded-3xl border border-zinc-900 bg-zinc-950/40 p-1">
          <div className="overflow-hidden rounded-[22px] bg-black">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-950/20 text-[10px] uppercase tracking-widest text-zinc-500">
                  <th className="px-6 py-4 font-black">Producción</th>
                  <th className="px-6 py-4 font-black">Categoría</th>
                  <th className="px-6 py-4 font-black">Estado</th>
                  <th className="px-6 py-4 font-black">Fecha</th>
                  <th className="px-6 py-4 font-black text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/50">
                {works.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                       <LayoutGrid className="h-8 w-8 text-zinc-800 mx-auto mb-4" />
                       <p className="text-zinc-600 font-medium italic">Aún no has registrado ningún video.</p>
                    </td>
                  </tr>
                ) : (
                  works.map((work) => (
                    <tr key={work.id} className="group hover:bg-zinc-950/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                           <div className="h-10 w-16 overflow-hidden rounded-md bg-zinc-900 border border-zinc-800">
                             <img src={work.thumbnail_url || ""} alt="" className="h-full w-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                           </div>
                           <span className="font-bold text-sm text-zinc-200">{work.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-[10px] text-zinc-500">
                          {work.category?.name || "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={work.status} />
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-zinc-600 font-mono" suppressHydrationWarning>
                          {new Date(work.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-tighter">
                          Detalles
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: MyWork['status'] }) {
  const styles = {
    pending: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    approved: "text-green-500 bg-green-500/10 border-green-500/20",
    rejected: "text-red-500 bg-red-500/10 border-red-500/20",
  }

  const icons = {
    pending: <Clock className="h-3 w-3" />,
    approved: <CheckCircle className="h-3 w-3" />,
    rejected: <XCircle className="h-3 w-3" />,
  }

  const labels = {
    pending: "Pendiente",
    approved: "Publicada",
    rejected: "Rechazada",
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${styles[status]}`}>
      {icons[status]}
      {labels[status]}
    </span>
  )
}
