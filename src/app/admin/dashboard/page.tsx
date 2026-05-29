import { createClient } from '@/lib/supabase/server'
import { Header } from '@/components/layout/Header'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  Users, UserCog, Calendar, ClipboardList,
  AlertTriangle, TrendingUp, ChevronRight, CheckCircle
} from 'lucide-react'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { formatDate, formatTime } from '@/lib/utils'
import type { Cita } from '@/types'

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase.from('perfiles').select('*').eq('id', user.id).single()

  const hoy = new Date().toISOString().split('T')[0]

  const [
    { count: totalPacientes },
    { count: totalMedicos },
    { count: citasHoy },
    { count: citasPendientes },
    { count: citasEmergencia },
    { data: ultimasCitas },
  ] = await Promise.all([
    supabase.from('pacientes').select('*', { count: 'exact', head: true }),
    supabase.from('medicos').select('*', { count: 'exact', head: true }).eq('estado', 'activo'),
    supabase.from('citas').select('*', { count: 'exact', head: true }).eq('fecha_cita', hoy),
    supabase.from('citas').select('*', { count: 'exact', head: true }).eq('estado', 'pendiente'),
    supabase.from('citas').select('*', { count: 'exact', head: true }).eq('prioridad', 'emergencia').neq('estado', 'atendida'),
    supabase
      .from('citas')
      .select('*, pacientes(perfiles(nombres, apellidos)), medicos(perfiles(nombres, apellidos)), especialidades(nombre)')
      .order('created_at', { ascending: false })
      .limit(8),
  ])

  return (
    <>
      <Header
        titulo="Panel de administración"
        subtitulo={`Resumen del sistema · ${formatDate(hoy)}`}
        nombres={perfil?.nombres ?? ''}
        apellidos={perfil?.apellidos ?? ''}
      />

      {/* Alerta emergencias */}
      {(citasEmergencia ?? 0) > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-2xl px-5 py-4 mb-6">
          <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-bold text-red-800">
              {citasEmergencia} cita(s) de emergencia pendiente(s)
            </p>
            <p className="text-sm text-red-600">Requieren atención inmediata</p>
          </div>
          <Link href="/admin/citas" className="ml-auto btn-danger text-sm px-4 py-2">
            Ver ahora
          </Link>
        </div>
      )}

      {/* Stats principales */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon={<Users className="h-6 w-6 text-blue-600" />}    label="Total pacientes"   value={String(totalPacientes ?? 0)} href="/admin/pacientes"   color="bg-blue-50" />
        <StatCard icon={<UserCog className="h-6 w-6 text-green-600" />} label="Médicos activos"   value={String(totalMedicos ?? 0)}   href="/admin/medicos"     color="bg-green-50" />
        <StatCard icon={<Calendar className="h-6 w-6 text-purple-600" />} label="Citas hoy"       value={String(citasHoy ?? 0)}       href="/admin/citas"       color="bg-purple-50" />
        <StatCard icon={<ClipboardList className="h-6 w-6 text-yellow-600" />} label="Pendientes" value={String(citasPendientes ?? 0)} href="/admin/citas"       color="bg-yellow-50" />
        <StatCard icon={<AlertTriangle className="h-6 w-6 text-red-600" />} label="Emergencias"   value={String(citasEmergencia ?? 0)} href="/admin/citas"       color="bg-red-50" />
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { href: '/admin/pacientes',      label: 'Gestionar pacientes',     icon: Users },
          { href: '/admin/medicos',        label: 'Gestionar médicos',       icon: UserCog },
          { href: '/admin/especialidades', label: 'Especialidades',          icon: TrendingUp },
          { href: '/admin/citas',          label: 'Todas las citas',         icon: Calendar },
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="card card-hover flex flex-col items-center justify-center gap-3 py-6 text-center hover:border-blue-200 transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
              <Icon className="h-6 w-6 text-blue-600" />
            </div>
            <p className="text-sm font-semibold text-gray-700">{label}</p>
          </Link>
        ))}
      </div>

      {/* Últimas citas */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">Últimas citas registradas</h2>
          <Link href="/admin/citas" className="text-sm text-blue-600 font-semibold hover:underline flex items-center gap-1">
            Ver todas <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Paciente</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Médico</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Especialidad</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Prioridad</th>
              </tr>
            </thead>
            <tbody>
              {(ultimasCitas ?? []).map((cita: Cita & {
                pacientes: { perfiles: { nombres: string; apellidos: string } | null } | null
                medicos: { perfiles: { nombres: string; apellidos: string } | null } | null
                especialidades: { nombre: string } | null
              }) => (
                <tr key={cita.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-2 font-medium text-gray-900">
                    {cita.pacientes?.perfiles?.nombres} {cita.pacientes?.perfiles?.apellidos}
                  </td>
                  <td className="py-3 px-2 text-gray-600">
                    Dr(a). {cita.medicos?.perfiles?.nombres} {cita.medicos?.perfiles?.apellidos}
                  </td>
                  <td className="py-3 px-2 text-gray-600">{cita.especialidades?.nombre}</td>
                  <td className="py-3 px-2 text-gray-600">
                    {formatDate(cita.fecha_cita)} {formatTime(cita.hora_cita)}
                  </td>
                  <td className="py-3 px-2"><EstadoCitaBadge estado={cita.estado} /></td>
                  <td className="py-3 px-2"><PrioridadBadge prioridad={cita.prioridad} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function StatCard({ icon, label, value, href, color }: {
  icon: React.ReactNode; label: string; value: string; href: string; color: string
}) {
  return (
    <Link href={href} className="card card-hover flex items-center gap-3 hover:border-blue-200 transition-all">
      <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>{icon}</div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </Link>
  )
}
