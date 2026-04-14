/* eslint-disable */
import { describe, it, expect, beforeAll } from 'vitest'
import { createClient } from '@supabase/supabase-js'

// Estos tests requieren que Supabase esté corriendo localmente o en un entorno de staging
// Por ahora los configuramos para usar variables de entorno
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

const supabase = createClient(supabaseUrl, supabaseAnonKey)

describe('Supabase RLS: Security Policies', () => {
  
  it('Público: debe permitir leer obras aprobadas', async () => {
    const { data, error } = await supabase
      .from('works')
      .select('id')
      .eq('status', 'approved')
      .limit(1)
    
    expect(error).toBeNull()
  })

  it('Público: NO debe permitir ver detalles de obras en estado "pending"', async () => {
    const { data } = await supabase
      .from('works')
      .select('id')
      .eq('status', 'pending')
    
    // RLS de Supabase devuelve array vacío si no tienes permiso, no un error 403
    expect(data?.length).toBe(0)
  })

  it('Público: NO debe permitir insertar obras de forma anónima', async () => {
    const { error } = await supabase
      .from('works')
      .insert({ title: 'Hack Test', video_id: '123' })
    
    // Debería fallar por falta de permisos o por falta de auth.uid()
    expect(error).not.toBeNull()
  })

  it('Público: NO debe permitir modificar perfiles ajenos', async () => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', '550e8400-e29b-41d4-a716-446655440000') // UUID random
    
    // Fallará si no estamos autenticados como ese ID
    expect(error).not.toBeNull()
  })
})
