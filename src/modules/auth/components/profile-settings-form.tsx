"use client"

import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, Check, AlertCircle } from "lucide-react"

import { updateProfileAction } from "@/modules/auth/settings-actions"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Profile } from "@/types/supabase"

const profileSchema = z.object({
  display_name:  z.string().max(60, "Máximo 60 caracteres").optional(),
  bio:           z.string().max(500, "Máximo 500 caracteres").optional(),
  website_url:   z.string().url("Introduce una URL válida (https://...)").optional().or(z.literal("")),
  twitter_url:   z.string().url("Introduce una URL válida").optional().or(z.literal("")),
  instagram_url: z.string().url("Introduce una URL válida").optional().or(z.literal("")),
  youtube_url:   z.string().url("Introduce una URL válida").optional().or(z.literal("")),
})

type ProfileFormData = z.infer<typeof profileSchema>

export function ProfileSettingsForm({ profile }: { profile: Profile }) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      display_name:  profile.display_name  ?? "",
      bio:           profile.bio           ?? "",
      website_url:   profile.website_url   ?? "",
      twitter_url:   profile.twitter_url   ?? "",
      instagram_url: profile.instagram_url ?? "",
      youtube_url:   profile.youtube_url   ?? "",
    },
  })

  function onSubmit(values: ProfileFormData) {
    setStatus("idle")
    setErrorMsg(null)
    startTransition(async () => {
      const fd = new FormData()
      Object.entries(values).forEach(([k, v]) => fd.append(k, v ?? ""))
      const result = await updateProfileAction(fd)
      if (result?.error) { setStatus("error"); setErrorMsg(result.error) }
      else                 setStatus("success")
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Feedback inline */}
        {status === "success" && (
          <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-md px-4 py-3">
            <Check className="h-4 w-4 shrink-0" />
            Cambios guardados correctamente
          </div>
        )}
        {status === "error" && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-4 py-3">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={form.control} name="display_name" render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre visible</FormLabel>
              <FormControl>
                <Input placeholder="Tu nombre artístico" disabled={isPending} className="bg-background/50" {...field} />
              </FormControl>
              <FormDescription>Aparecerá en tu perfil público y en los créditos de tus obras.</FormDescription>
              <FormMessage />
            </FormItem>
          )} />

          <FormItem>
            <FormLabel>Username</FormLabel>
            <Input value={`@${profile.username}`} disabled className="bg-background/30 text-muted-foreground" readOnly />
            <FormDescription>El nombre de usuario no es editable.</FormDescription>
          </FormItem>
        </div>

        <FormField control={form.control} name="bio" render={({ field }) => (
          <FormItem>
            <FormLabel>Biografía</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Cuéntanos quién eres como creador de cine con IA…"
                disabled={isPending}
                className="bg-background/50 resize-none min-h-[100px]"
                {...field}
              />
            </FormControl>
            <FormDescription>Máx. 500 caracteres. {field.value?.length ?? 0}/500</FormDescription>
            <FormMessage />
          </FormItem>
        )} />

        <div className="border-t border-zinc-800 pt-6 space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Links y Redes Sociales</h3>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {(["website_url", "twitter_url", "instagram_url", "youtube_url"] as const).map((fieldName) => {
              const labels: Record<typeof fieldName, string> = {
                website_url:   "Portfolio / Web",
                twitter_url:   "Twitter / X",
                instagram_url: "Instagram",
                youtube_url:   "Canal YouTube",
              }
              const placeholders: Record<typeof fieldName, string> = {
                website_url:   "https://miportfolio.com",
                twitter_url:   "https://twitter.com/usuario",
                instagram_url: "https://instagram.com/usuario",
                youtube_url:   "https://youtube.com/@canal",
              }
              return (
                <FormField key={fieldName} control={form.control} name={fieldName} render={({ field }) => (
                  <FormItem>
                    <FormLabel>{labels[fieldName]}</FormLabel>
                    <FormControl>
                      <Input
                        type="url"
                        placeholder={placeholders[fieldName]}
                        disabled={isPending}
                        className="bg-background/50"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              )
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Guardar cambios
          </Button>
        </div>
      </form>
    </Form>
  )
}
