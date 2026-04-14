import { redirect } from "next/navigation"
import { Film } from "lucide-react"
import { createServerClient } from "@/lib/supabase/server"
import { getAdminCategories, getAdminVideos } from "@/modules/admin/queries"
import { VideosTable } from "@/modules/admin/components/VideosTable"
import { BulkImportDialog } from "@/modules/admin/components/BulkImportDialog"

export const metadata = {
  title: "Videos — Admin Panel",
}

export default async function AdminVideosPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") redirect("/403")

  const [videos, categories] = await Promise.all([
    getAdminVideos(),
    getAdminCategories(),
  ])

  return (
    <main className="min-h-screen bg-black pb-20 pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-primary/20 bg-primary/10 p-2.5">
              <Film className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase italic text-white">Gestión de videos</h1>
              <p className="text-xs font-mono uppercase tracking-widest text-zinc-500">
                Admin only · listado, borrado e importación
              </p>
            </div>
          </div>
          <BulkImportDialog categories={categories} />
        </div>

        <VideosTable initialVideos={videos} />
      </div>
    </main>
  )
}
