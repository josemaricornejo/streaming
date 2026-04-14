import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { Profile } from "@/types/supabase"
import { Globe, Link as LinkIcon } from "lucide-react"

export function CreatorHeader({ profile }: { profile: Profile }) {
  const displayName = profile.display_name || profile.username
  
  const isSpecialRole = profile.role === "creator" || profile.role === "admin"
  const displayRole = profile.role === "admin" ? "Curador / Admin" : "Director AI"
  
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-6 py-8">
      <Avatar className="h-24 w-24 md:h-32 md:w-32 border-2 border-zinc-800">
        <AvatarImage src={profile.avatar_url || ""} alt={displayName} className="object-cover" />
        <AvatarFallback className="text-2xl font-bold bg-zinc-900 border-zinc-800 border">
          {displayName.substring(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{displayName}</h1>
          <p className="text-muted-foreground">@{profile.username}</p>
        </div>
        
        {isSpecialRole && (
          <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/30 border-0">
            {displayRole}
          </Badge>
        )}

        {profile.bio ? (
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300">
            {profile.bio}
          </p>
        ) : (
          <p className="max-w-2xl text-sm italic text-zinc-600">
            Este creador aún no ha escrito una biografía.
          </p>
        )}

        <div className="flex flex-wrap gap-4 pt-2">
          {profile.website_url && (
            <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 text-sm">
              <Globe className="h-4 w-4" /> Portfolio
            </a>
          )}
          {profile.twitter_url && (
            <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 text-sm">
              <LinkIcon className="h-4 w-4" /> Twitter
            </a>
          )}
          {profile.instagram_url && (
            <a href={profile.instagram_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 text-sm">
              <LinkIcon className="h-4 w-4" /> Instagram
            </a>
          )}
          {profile.youtube_url && (
            <a href={profile.youtube_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 text-sm">
              <LinkIcon className="h-4 w-4" /> YouTube
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
