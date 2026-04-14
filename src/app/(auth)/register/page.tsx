import { Metadata } from "next"
import Link from "next/link"
import { RegisterForm } from "@/modules/auth/components/register-form"

export const metadata: Metadata = {
  title: "Regístrate | AI Cinema",
  description: "Crea una cuenta en AI Cinema para comenzar a compartir y descubrir contenido.",
}

export default function RegisterPage() {
  return (
    <>
      <RegisterForm />
      <div className="mt-6 text-center text-sm">
        ¿Ya tienes una cuenta?{" "}
        <Link href="/login" className="underline underline-offset-4 font-medium text-primary hover:text-primary/80 transition-colors">
          Inicia sesión aquí
        </Link>
      </div>
    </>
  )
}
