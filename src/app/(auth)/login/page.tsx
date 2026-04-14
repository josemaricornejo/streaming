import { Metadata } from "next"
import Link from "next/link"
import { LoginForm } from "@/modules/auth/components/login-form"

export const metadata: Metadata = {
  title: "Iniciar sesión | AI Cinema",
  description: "Inicia sesión en tu cuenta para acceder a la plataforma AI Cinema.",
}

export default function LoginPage() {
  return (
    <>
      <LoginForm />
      <div className="mt-6 text-center text-sm">
        ¿No tienes una cuenta?{" "}
        <Link href="/register" className="underline underline-offset-4 font-medium text-primary hover:text-primary/80 transition-colors">
          Regístrate aquí
        </Link>
      </div>
    </>
  )
}
