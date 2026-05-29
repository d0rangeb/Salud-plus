import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/layout/Sidebar'

export default async function PacienteLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*, roles(nombre)')
    .eq('id', user.id)
    .single()

  if (!perfil) redirect('/login')

  const rol = (perfil.roles as { nombre: string } | null)?.nombre
  if (rol === 'admin')  redirect('/admin/dashboard')
  if (rol === 'medico') redirect('/medico/dashboard')

  const { count } = await supabase
    .from('notificaciones')
    .select('*', { count: 'exact', head: true })
    .eq('perfil_id', user.id)
    .eq('leido', false)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar
        rol="paciente"
        nombres={perfil.nombres}
        apellidos={perfil.apellidos}
        notificaciones={count ?? 0}
      />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-7 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
