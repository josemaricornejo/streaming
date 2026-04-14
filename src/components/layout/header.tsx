import Link from "next/link"
import { createServerClient } from "@/lib/supabase/server"
import { getCategories } from "@/modules/studio/queries"

export async function Header() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const categories = await getCategories()

  return (
    <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-white/5">
      <div className="mx-auto flex h-16 max-w-full items-center justify-between px-6 sm:px-12">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-5 w-5 rounded-sm bg-primary rotate-45 shadow-[0_0_20px_rgba(255,204,0,0.3)]" />
          <span className="font-black text-lg tracking-tighter text-white uppercase italic">AI CINEMA</span>
        </Link>
        
        <nav className="hidden sm:flex items-center gap-8 text-[13px]">
          <Link href="/" className="font-bold tracking-tight text-zinc-400 hover:text-primary transition-colors">
            Inicio
          </Link>
          
          <div className="group relative">
            <button className="font-bold tracking-tight text-zinc-400 hover:text-primary transition-colors py-4">
              Categorías
            </button>
            <div className="absolute left-0 top-full hidden group-hover:block w-48 rounded-lg border border-zinc-900 bg-black/90 backdrop-blur-xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-t-primary/20">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="block rounded-md px-3 py-2 text-xs font-medium text-zinc-500 hover:bg-zinc-900 hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/studio/submit" className="font-bold tracking-tight text-white/90 hover:text-primary transition-colors px-3 py-1 rounded bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/20">
            Añadir video
          </Link>

          {user && (
            <div className="flex items-center gap-8">
              {/* Solo mostrar Moderación si es Admin */}
              <AdminLink user={user} />

              <Link 
                href="/studio" 
                className="font-black text-primary hover:text-primary/80 transition-colors border-l border-zinc-800 pl-8 tracking-tighter"
              >
                TU STUDIO
              </Link>
            </div>
          )}

          {!user && (
            <Link 
              href="/login" 
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

async function AdminLink({ user }: { user: { id: string } }) {
  const supabase = createServerClient()
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") return null

  return (
    <div className="flex items-center gap-6">
      <Link 
        href="/admin/moderation" 
        className="text-primary hover:text-primary/80 font-bold transition-colors flex items-center gap-1.5"
      >
        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        Moderación
      </Link>
      <Link 
        href="/admin/videos" 
        className="text-zinc-400 hover:text-white font-bold transition-colors flex items-center gap-1.5"
      >
        Gestión Videos
      </Link>
    </div>
  )
}
