import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  
  // Support for custom redirect after login via 'next' param
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = createServerClient()
    // Intercambia el código temporal PKCE (Proof Key for Code Exchange) por una sesión (tokens)
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Redirige eliminando los parámetros de autenticación visuales de la URL
      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error('Error Auth Callback:', error.message)
    }
  }

  // Falta código o Hubo un error de validación
  // Se redirecciona al login de vuelta
  return NextResponse.redirect(`${origin}/login?error=Authentication_Failed`)
}
