import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Calendar, Users, FileText, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { formatDate, formatTime } from '@/lib/utils'
import type { Cita } from '@/types'

export default async function MedicoDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase.from('perfiles').select('*').eq('id', user.id).single()
  const { data: medico } = await supabase.from('medicos').select('*, especialidades(nombre)').eq('perfil_id', user.id).single()

  if (!medico) {
    return (
      <div className="p-10 text-center">
        <p className="text-gray-500">No se encontró tu perfil de médico. Contacta al administrador.</p>
      </div>
    )
  }

  const hoy = new Date().toISOString().split('T')[0]

  const [{ data: citasHoy }, { data: citasPendientes }, { count: totalPacientes }] = await Promise.all([
    supabase
      .from('citas')
      .select('*, pacientes(perfiles(nombres, apellidos)), especialidades(nombre)')
      .eq('medico_id', medico.id)
      .eq('fecha_cita', hoy)
      .in('estado', ['pendiente', 'confirmada'])
      .order('hora_cita'),
    supabase
      .from('citas')
      .select('*, pacientes(perfiles(nombres, apellidos, dni)), especialidades(nombre)')
      .eq('medico_id', medico.id)
      .in('estado', ['pendiente', 'confirmada'])
      .gte('fecha_cita', hoy)
      .order('fecha_cita')
      .order('hora_cita')
      .limit(10),
    supabase
      .from('citas')
      .select('paciente_id', { count: 'exact', head: true })
      .eq('medico_id', medico.id),
  ])

  type CitaView = Cita & {
    pacientes: { perfiles: { nombres: string; apellidos: string; dni?: string } | null } | null
    especialidades: { nombre: string } | null
  }

  return (
    <>
      <Header
        titulo={`Bienvenido(a), Dr(a). ${perfil?.nombres}`}
        subtitulo={`${(medico.especialidades as { nombre: string } | null)?.nombre ?? ''} · ${formatDate(hoy)}`}
        nombres={perfil?.nombres ?? ''}
        apellidos={perfil?.apellidos ?? ''}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="card card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <Calendar className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase font-medium">Citas hoy</p>
            <p className="text-2xl font-bold text-gray-900">{citasHoy?.length ?? 0}</p>
          </div>
        </div>
        <div className="card card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center">
            <FileText className="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase font-medium">Pendientes</p>
            <p className="text-2xl font-bold text-gray-900">{citasPendientes?.length ?? 0}</p>
          </div>
        </div>
        <div className="card card-hover flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center">
            <Users className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase font-medium">Pacientes</p>
            <p className="text-2xl font-bold text-gray-900">{totalPacientes ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Citas de hoy */}
      <div className="card mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          Citas de hoy — {formatDate(hoy)}
        </h2>
        {!citasHoy?.length ? (
          <EmptyState type="citas" title="Sin citas hoy" description="No tienes consultas programadas para hoy." />
        ) : (
          <div className="space-y-3">
            {(citasHoy as CitaView[]).map(cita => (
              <div key={cita.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {cita.pacientes?.perfiles?.nombres} {cita.pacientes?.perfiles?.apellidos}
                  </p>
                  <p className="text-xs text-gray-500">{cita.especialidades?.nombre} · {formatTime(cita.hora_cita)}</p>
                  {cita.motivo && <p className="text-xs text-gray-400 mt-0.5">Motivo: {cita.motivo}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <EstadoCitaBadge estado={cita.estado} />
                  <PrioridadBadge prioridad={cita.prioridad} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Próximas citas */}
      {(citasPendientes?.length ?? 0) > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Próximas citas pendientes</h2>
          <div className="space-y-3">
            {(citasPendientes as CitaView[]).map(cita => (
              <div key={cita.id} className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">
                    {cita.pacientes?.perfiles?.nombres} {cita.pacientes?.perfiles?.apellidos}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDate(cita.fecha_cita)} · {formatTime(cita.hora_cita)}
                  </p>
                </div>
                <EstadoCitaBadge estado={cita.estado} />
                <PrioridadBadge prioridad={cita.prioridad} />
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
