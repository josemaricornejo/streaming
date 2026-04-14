"use client"

import { useState, useTransition, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Shield, Loader2, AlertCircle } from "lucide-react"
import { Input }  from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label }  from "@/components/ui/label"
import { loginMfaChallengeAction } from "@/modules/auth/mfa-actions"

type Factor = { id: string; friendly_name?: string | null }

export function MfaChallengePage({ factors }: { factors: Factor[] }) {
  const router = useRouter()
  const [code,      setCode]      = useState("")
  const [error,     setError]     = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // auto-focus input on mount
  useEffect(() => {
    document.getElementById("mfa-code-input")?.focus()
  }, [])

  // Si no hay factores enrolados, redirige a admin
  useEffect(() => {
    if (!factors.length) router.push("/admin")
  }, [factors, router])

  const factor = factors[0]

  function handleVerify() {
    setError(null)
    if (code.length !== 6) { setError("El código debe tener exactamente 6 dígitos."); return }
    startTransition(async () => {
      const result = await loginMfaChallengeAction(factor.id, code)
      if (result.error) {
        setError(result.error)
        setCode("")
        return
      }
      // Éxito — redirige al destino original o al panel admin
      const params = new URLSearchParams(window.location.search)
      router.push(params.get("next") ?? "/admin")
    })
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && code.length === 6) handleVerify()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-14 w-14 bg-primary/10 rounded-full flex items-center justify-center">
          <Shield className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Verificación en dos pasos</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          Abre tu aplicación autenticadora y escribe el código de 6 dígitos que muestra para <strong>AI Cinema</strong>.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="space-y-3">
        <Label htmlFor="mfa-code-input" className="text-sm">
          Código de un solo uso (6 dígitos)
        </Label>
        <Input
          id="mfa-code-input"
          placeholder="000000"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
          onKeyDown={handleKeyDown}
          className="font-mono text-2xl tracking-[0.5em] text-center h-14 bg-background/50"
          disabled={isPending}
          autoComplete="one-time-code"
          inputMode="numeric"
        />
      </div>

      <Button
        onClick={handleVerify}
        disabled={isPending || code.length < 6}
        className="w-full h-11"
      >
        {isPending
          ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verificando…</>
          : "Confirmar y acceder al panel"
        }
      </Button>

      <p className="text-center text-xs text-zinc-600">
        Si perdiste acceso a tu app autenticadora, contacta con el equipo técnico para recuperar el acceso.
      </p>
    </div>
  )
}
