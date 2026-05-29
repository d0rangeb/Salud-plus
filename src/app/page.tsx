import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol_id, roles(nombre)')
    .eq('id', user.id)
    .single()

  const rol = (perfil?.roles as unknown as { nombre: string } | null)?.nombre

  if (rol === 'admin')   redirect('/admin/dashboard')
  if (rol === 'medico')  redirect('/medico/dashboard')
  redirect('/dashboard')
}
