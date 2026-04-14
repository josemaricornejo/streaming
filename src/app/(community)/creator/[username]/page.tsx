import { notFound } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { CreatorHeader } from "@/modules/community/components/creator-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Metadata } from "next"

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  const supabase = createServerClient()
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, username, bio, avatar_url")
    .eq("username", params.username)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .single() as any

  if (!profile) return { title: "Creator Not Found | AI Cinema" }

  const displayName = profile.display_name || profile.username
  
  return {
    title: `${displayName} (@${profile.username}) - Director AI | AI Cinema`,
    description: profile.bio || `Perfil oficial de ${displayName} en AI Cinema.`,
    openGraph: {
      images: profile.avatar_url ? [profile.avatar_url] : []
    }
  }
}

export default async function CreatorProfilePage({ params }: { params: { username: string } }) {
  const supabase = createServerClient()
  
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", params.username)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .single() as any

  if (!profile) {
    notFound()
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen pb-12 pt-8">
      <CreatorHeader profile={profile} />
      
      <div className="mt-8">
        <Tabs defaultValue="works" className="w-full">
          <TabsList className="w-full justify-start border-b border-zinc-800 rounded-none bg-transparent p-0 mb-6 flex-wrap h-auto gap-4">
            <TabsTrigger 
              value="works" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-2 py-3"
            >
              Cinegrafía
            </TabsTrigger>
            <TabsTrigger 
              value="reviews" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-2 py-3"
            >
              Críticas y Reseñas
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="works" className="mt-0 outline-none">
            <div className="py-24 text-center border border-dashed border-zinc-800 rounded-lg bg-zinc-900/20">
              <p className="text-muted-foreground italic mb-2">Aquí residirán las obras visuales de {profile.display_name || profile.username}.</p>
              <p className="text-sm text-zinc-600">(Catálogo en desarrollo para la Fase 2)</p>
            </div>
          </TabsContent>
          
          <TabsContent value="reviews" className="mt-0 outline-none">
            <div className="py-24 text-center border border-dashed border-zinc-800 rounded-lg bg-zinc-900/20">
               <p className="text-muted-foreground italic">El historial de reseñas de este usuario aún no está disponible.</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
