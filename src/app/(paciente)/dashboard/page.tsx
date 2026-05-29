import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import {
  Calendar, CalendarCheck, Stethoscope, Users,
  PlusCircle, FileText, Lightbulb, ChevronRight
} from 'lucide-react'
import { formatDate, formatTime } from '@/lib/utils'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: paciente } = await supabase
    .from('pacientes')
    .select('id')
    .eq('perfil_id', user.id)
    .single()

  let proximaCita = null
  let citasCompletadas = 0
  let proximasCitas: unknown[] = []

  if (paciente) {
    const hoy = new Date().toISOString().split('T')[0]

    const { data: cita } = await supabase
      .from('citas')
      .select('*, medicos(*, perfiles(nombres, apellidos)), especialidades(nombre)')
      .eq('paciente_id', paciente.id)
      .gte('fecha_cita', hoy)
      .in('estado', ['pendiente', 'confirmada'])
      .order('fecha_cita')
      .order('hora_cita')
      .limit(1)
      .single()

    proximaCita = cita

    const { count } = await supabase
      .from('citas')
      .select('*', { count: 'exact', head: true })
      .eq('paciente_id', paciente.id)
      .eq('estado', 'atendida')

    citasCompletadas = count ?? 0

    const { data: proximas } = await supabase
      .from('citas')
      .select('*, medicos(*, perfiles(nombres, apellidos)), especialidades(nombre)')
      .eq('paciente_id', paciente.id)
      .gte('fecha_cita', hoy)
      .in('estado', ['pendiente', 'confirmada'])
      .order('fecha_cita')
      .order('hora_cita')
      .limit(5)

    proximasCitas = proximas ?? []
  }

  const { count: totalEspecialidades } = await supabase
    .from('especialidades')
    .select('*', { count: 'exact', head: true })
    .eq('estado', 'activo')

  const { count: totalMedicos } = await supabase
    .from('medicos')
    .select('*', { count: 'exact', head: true })
    .eq('estado', 'activo')

  const { count: notifNoLeidas } = await supabase
    .from('notificaciones')
    .select('*', { count: 'exact', head: true })
    .eq('perfil_id', user.id)
    .eq('leido', false)

  return (
    <>
      <Header
        titulo={`Bienvenido(a), ${perfil?.nombres ?? 'Paciente'}`}
        subtitulo="Aquí encontrarás tu información médica y podrás gestionar tus citas"
        nombres={perfil?.nombres ?? ''}
        apellidos={perfil?.apellidos ?? ''}
        notificaciones={notifNoLeidas ?? 0}
      />

      {/* Tarjetas de estadísticas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<Calendar className="h-6 w-6 text-blue-600" />}
          label="Próxima cita"
          value={proximaCita ? formatDate((proximaCita as { fecha_cita: string }).fecha_cita) : 'Sin citas'}
          sub={proximaCita ? formatTime((proximaCita as { hora_cita: string }).hora_cita) : '—'}
          color="bg-blue-50"
        />
        <StatCard
          icon={<CalendarCheck className="h-6 w-6 text-green-600" />}
          label="Citas atendidas"
          value={String(citasCompletadas)}
          color="bg-green-50"
        />
        <StatCard
          icon={<Stethoscope className="h-6 w-6 text-purple-600" />}
          label="Especialidades"
          value={String(totalEspecialidades ?? 0)}
          color="bg-purple-50"
        />
        <StatCard
          icon={<Users className="h-6 w-6 text-orange-600" />}
          label="Médicos activos"
          value={String(totalMedicos ?? 0)}
          color="bg-orange-50"
        />
      </div>

      {/* Botones de acción rápida */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <ActionButton
          href="/citas?nueva=1"
          icon={<PlusCircle className="h-6 w-6" />}
          title="Agendar cita"
          desc="Reserva tu próxima consulta médica"
          primary
        />
        <ActionButton
          href="/historial"
          icon={<FileText className="h-6 w-6" />}
          title="Mi historial"
          desc="Consulta tus atenciones anteriores"
        />
        <ActionButton
          href="/orientacion"
          icon={<Lightbulb className="h-6 w-6" />}
          title="Orientación rápida"
          desc="¿Qué especialista necesitas?"
        />
      </div>

      {/* Próximas citas */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Próximas citas</h2>
          <Link href="/citas" className="text-sm text-blue-600 font-semibold hover:underline flex items-center gap-1">
            Ver todas <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {proximasCitas.length === 0 ? (
          <EmptyState
            type="citas"
            title="Sin citas programadas"
            description="No tienes citas próximas. Agenda una consulta para empezar."
            action={
              <Link href="/citas?nueva=1" className="btn-primary text-sm">
                <PlusCircle className="h-4 w-4" /> Agendar primera cita
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {(proximasCitas as Array<{
              id: string
              fecha_cita: string
              hora_cita: string
              motivo: string | null
              estado: import('@/types').EstadoCita
              prioridad: import('@/types').PrioridadCita
              medicos: { perfiles: { nombres: string; apellidos: string } | null } | null
              especialidades: { nombre: string } | null
            }>).map((cita) => (
              <div key={cita.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-blue-50/30 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">
                    Dr(a). {cita.medicos?.perfiles?.nombres} {cita.medicos?.perfiles?.apellidos}
                  </p>
                  <p className="text-xs text-gray-500">{cita.especialidades?.nombre}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {formatDate(cita.fecha_cita)} · {formatTime(cita.hora_cita)}
                  </p>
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
    </>
  )
}

// --- Sub-componentes ---

function StatCard({ icon, label, value, sub, color }: {
  icon: React.ReactNode
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <div className="card card-hover flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-base font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </div>
    </div>
  )
}

function ActionButton({ href, icon, title, desc, primary }: {
  href: string
  icon: React.ReactNode
  title: string
  desc: string
  primary?: boolean
}) {
  return (
    <Link
      href={href}
      className={`group flex items-center gap-4 p-5 rounded-2xl border transition-all duration-200 hover:shadow-card-hover ${
        primary
          ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700'
          : 'bg-white border-gray-100 hover:border-blue-200'
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
        primary ? 'bg-blue-500' : 'bg-gray-100 group-hover:bg-blue-50'
      }`}>
        <span className={primary ? 'text-white' : 'text-gray-600 group-hover:text-blue-600'}>
          {icon}
        </span>
      </div>
      <div>
        <p className={`font-bold text-sm ${primary ? 'text-white' : 'text-gray-900'}`}>{title}</p>
        <p className={`text-xs mt-0.5 ${primary ? 'text-blue-100' : 'text-gray-500'}`}>{desc}</p>
      </div>
    </Link>
  )
}
