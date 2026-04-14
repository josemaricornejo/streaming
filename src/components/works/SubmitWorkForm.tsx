"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { AlertCircle, Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { submitWork } from "@/modules/studio/actions"
import type { Category } from "@/modules/studio/queries"

type MetadataResponse = {
  video_id: string
  title: string
  description?: string
  thumbnail_url: string
  duration_secs: number
}

const formSchema = z.object({
  embed_url: z.string().url("URL inválida").includes("youtube.com", { message: "Solo se admite YouTube por ahora" }),
  title: z.string().min(2, "Título demasiado corto"),
  description: z.string().min(10, "Sinopsis demasiado corta"),
  category_id: z.string().min(1, "Selecciona una categoría"),
  release_year: z.coerce.number().min(2020).max(2030),
  tags: z.string().optional(),
})

interface Props {
  categories: Category[]
}

export function SubmitWorkForm({ categories }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isValidating, setIsValidating] = useState(false)
  const [metadata, setMetadata] = useState<MetadataResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      embed_url: "",
      title: "",
      description: "",
      category_id: "",
      release_year: new Date().getFullYear(),
      tags: "",
    },
  })

  async function onValidate() {
    const url = form.getValues("embed_url")
    if (!url) return
    setIsValidating(true)
    setError(null)
    try {
      const res = await fetch("/api/video/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "No se pudo validar el video.")
        return
      }
      const parsed = data as MetadataResponse
      setMetadata(parsed)
      form.setValue("title", parsed.title)
      form.setValue("description", parsed.description || "")
    } catch {
      setError("Error de conexión al validar el video.")
    } finally {
      setIsValidating(false)
    }
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      let resolvedMetadata = metadata

      if (!resolvedMetadata) {
        try {
          const res = await fetch("/api/video/metadata", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: values.embed_url }),
          })
          if (res.ok) {
            resolvedMetadata = await res.json() as MetadataResponse
          }
        } catch {
          // si falla, dejamos fallback para que no bloquee el submit
        }
      }

      const response = await submitWork({
        ...values,
        embed_provider: "youtube",
        video_id: resolvedMetadata?.video_id || "",
        thumbnail_url: resolvedMetadata?.thumbnail_url || "",
        duration_secs: resolvedMetadata?.duration_secs || 0,
        tags: (values.tags || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
      })
      if (response.success) {
        router.push("/studio/success")
      } else {
        setError(response.error || "No se pudo publicar el video.")
      }
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border border-zinc-900 bg-zinc-950/40 p-6">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <FormField
            control={form.control}
            name="embed_url"
            render={({ field }) => (
              <FormItem>
                <FormLabel>URL de YouTube</FormLabel>
                <FormControl><Input {...field} placeholder="https://www.youtube.com/watch?v=..." /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="button" onClick={onValidate} disabled={isValidating || isPending} className="self-end">
            {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {error && <p className="flex items-center gap-2 text-sm text-red-400"><AlertCircle className="h-4 w-4" />{error}</p>}

        <FormField control={form.control} name="title" render={({ field }) => (
          <FormItem><FormLabel>Título</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Descripción</FormLabel><FormControl><Textarea {...field} className="h-28" /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="category_id" render={({ field }) => (
          <FormItem>
            <FormLabel>Categoría</FormLabel>
            <select {...field} className="w-full rounded-md border border-zinc-800 bg-zinc-900 p-2 text-sm">
              <option value="">Selecciona una categoría</option>
              {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
            </select>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="release_year" render={({ field }) => (
          <FormItem><FormLabel>Año</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="tags" render={({ field }) => (
          <FormItem><FormLabel>Tags</FormLabel><FormControl><Input {...field} placeholder="terror, suspense, found footage" /></FormControl><FormMessage /></FormItem>
        )} />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Publicar video
        </Button>
      </form>
    </Form>
  )
}
