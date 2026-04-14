"use client"

import { useState, useTransition } from "react"
import { Loader2, Check, AlertCircle, ShieldCheck } from "lucide-react"

import { changePasswordAction } from "@/modules/auth/settings-actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

export function ChangePasswordForm() {
  const [newPass,     setNewPass]     = useState("")
  const [confirmPass, setConfirmPass] = useState("")
  const [status,      setStatus]      = useState<"idle" | "success" | "error">("idle")
  const [errorMsg,    setErrorMsg]    = useState<string | null>(null)
  const [isPending,   startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus("idle")
    setErrorMsg(null)

    if (newPass !== confirmPass) {
      setStatus("error")
      setErrorMsg("Las contraseñas no coinciden")
      return
    }

    startTransition(async () => {
      const fd = new FormData()
      fd.append("new_password",     newPass)
      fd.append("confirm_password", confirmPass)
      const result = await changePasswordAction(fd)
      if (result?.error) {
        setStatus("error")
        setErrorMsg(result.error)
      } else {
        setStatus("success")
        setNewPass("")
        setConfirmPass("")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
          <ShieldCheck className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium">Cambiar contraseña</p>
          <p className="text-xs text-muted-foreground">Escoge una nueva contraseña de al menos 6 caracteres.</p>
        </div>
      </div>

      {status === "success" && (
        <div className="flex items-center gap-2 text-sm text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-md px-4 py-3">
          <Check className="h-4 w-4 shrink-0" />
          Contraseña actualizada correctamente.
        </div>
      )}
      {status === "error" && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="new_password">Nueva contraseña</Label>
        <Input
          id="new_password"
          type="password"
          placeholder="••••••••"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          disabled={isPending}
          className="bg-background/50"
          required
          minLength={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm_password">Confirmar contraseña</Label>
        <Input
          id="confirm_password"
          type="password"
          placeholder="••••••••"
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          disabled={isPending}
          className="bg-background/50"
          required
          minLength={6}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="outline" disabled={isPending || !newPass || !confirmPass}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Actualizar contraseña
        </Button>
      </div>
    </form>
  )
}
