"use client"

import { useState, useTransition } from "react"
import {
  ShieldAlert, ShieldCheck, Copy, Check,
  Loader2, Trash2, AlertCircle, KeyRound
} from "lucide-react"
import { Button }  from "@/components/ui/button"
import { Input }   from "@/components/ui/input"
import { Label }   from "@/components/ui/label"
import { Badge }   from "@/components/ui/badge"
import {
  enrollMfaAction,
  verifyMfaEnrollAction,
  unenrollMfaAction,
} from "@/modules/auth/mfa-actions"

type Factor = { id: string; friendly_name?: string | null; status: string }

type Props = {
  /** Factores TOTP ya enrolados que vienen del servidor (SSR) */
  enrolledFactors: Factor[]
}

type Step = "idle" | "enrolling" | "verifying" | "done"

export function MfaSetup({ enrolledFactors }: Props) {
  const [factors, setFactors] = useState<Factor[]>(enrolledFactors)
  const [step,    setStep]    = useState<Step>("idle")
  const [factorId, setFactorId] = useState("")
  const [qrCode,   setQrCode]   = useState("")
  const [secret,   setSecret]   = useState("")
  const [code,     setCode]     = useState("")
  const [error,    setError]    = useState<string | null>(null)
  const [copied,   setCopied]   = useState(false)
  const [isPending, startTransition] = useTransition()

  const isActive = factors.some(f => f.status === "verified")

  function copySecret() {
    navigator.clipboard.writeText(secret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleEnroll() {
    setError(null)
    startTransition(async () => {
      const result = await enrollMfaAction()
      if (result.error) { setError(result.error); return }
      setFactorId(result.factorId!)
      setQrCode(result.qrCode!)
      setSecret(result.secret!)
      setStep("verifying")
    })
  }

  function handleVerify() {
    setError(null)
    if (code.length !== 6) { setError("El código debe tener 6 dígitos"); return }
    startTransition(async () => {
      const result = await verifyMfaEnrollAction(factorId, code)
      if (result.error) { setError(result.error); return }
      setStep("done")
      setFactors(prev => [...prev, { id: factorId, status: "verified" }])
      setCode("")
    })
  }

  function handleUnenroll(fId: string) {
    setError(null)
    startTransition(async () => {
      const result = await unenrollMfaAction(fId)
      if (result.error) { setError(result.error); return }
      setFactors(prev => prev.filter(f => f.id !== fId))
      setStep("idle")
    })
  }

  return (
    <div className="space-y-5">
      {/* Estado actual */}
      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3">
        <div className="flex items-center gap-3">
          {isActive
            ? <ShieldCheck className="h-5 w-5 text-emerald-400" />
            : <ShieldAlert className="h-5 w-5 text-amber-400" />
          }
          <div>
            <p className="text-sm font-medium">
              {isActive ? "Autenticación de dos factores activa" : "2FA no configurado"}
            </p>
            <p className="text-xs text-zinc-500">
              {isActive
                ? "Tu cuenta de admin está protegida con TOTP."
                : "Se recomienda encarecidamente para cuentas de administrador."}
            </p>
          </div>
        </div>
        {isActive
          ? <Badge variant="secondary" className="bg-emerald-400/10 text-emerald-400 border-0 shrink-0">Activo</Badge>
          : <Badge variant="secondary" className="bg-amber-400/10 text-amber-400 border-0 shrink-0">Inactivo</Badge>
        }
      </div>

      {/* Error global */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-md px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Paso: QR + Verificación */}
      {step === "verifying" && (
        <div className="space-y-5 rounded-lg border border-zinc-800 bg-zinc-900/30 p-5">
          <div>
            <h4 className="text-sm font-semibold mb-1">Paso 1 — Escanea el código QR</h4>
            <p className="text-xs text-zinc-500">
              Abre Google Authenticator, Microsoft Authenticator o cualquier app TOTP
              y escanea este código.
            </p>
          </div>

          {/* QR en SVG data URI */}
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCode}
              alt="QR code para 2FA"
              width={180}
              height={180}
              className="rounded-md border-4 border-white"
            />
          </div>

          {/* Secret manual */}
          <div className="space-y-1">
            <Label className="text-xs">O introduce este código manualmente</Label>
            <div className="flex gap-2">
              <Input
                value={secret}
                readOnly
                className="font-mono text-xs bg-background/50 text-muted-foreground"
              />
              <Button type="button" variant="outline" size="icon" onClick={copySecret}>
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2 border-t border-zinc-800 pt-4">
            <Label htmlFor="totp-code">Paso 2 — Introduce el código de 6 dígitos que genera la app</Label>
            <div className="flex gap-2">
              <Input
                id="totp-code"
                placeholder="123456"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
                className="font-mono tracking-widest text-center max-w-[140px] bg-background/50"
                disabled={isPending}
              />
              <Button onClick={handleVerify} disabled={isPending || code.length < 6}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Verificar y activar
              </Button>
              <Button
                variant="ghost"
                onClick={() => { setStep("idle"); setCode(""); setError(null) }}
                disabled={isPending}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Paso: Éxito */}
      {step === "done" && (
        <div className="flex items-center gap-3 text-sm text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-md px-4 py-3">
          <Check className="h-4 w-4 shrink-0" />
          ¡2FA activado correctamente! A partir de ahora, los logins de admin requerirán verificación TOTP.
        </div>
      )}

      {/* Factores enrolados activos */}
      {factors.filter(f => f.status === "verified").map(f => (
        <div key={f.id} className="flex items-center justify-between rounded-md border border-zinc-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-zinc-400" />
            <span className="text-sm font-mono text-zinc-400">{f.friendly_name ?? "Authenticator App"}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
            disabled={isPending}
            onClick={() => handleUnenroll(f.id)}
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Desactivar
          </Button>
        </div>
      ))}

      {/* Botón para iniciar enrolamiento si no hay factor activo */}
      {step === "idle" && !isActive && (
        <Button onClick={handleEnroll} disabled={isPending} className="w-full sm:w-auto">
          {isPending
            ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generando código QR…</>
            : <><ShieldCheck className="mr-2 h-4 w-4" /> Configurar 2FA con Authenticator</>
          }
        </Button>
      )}
    </div>
  )
}
