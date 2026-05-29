'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate, formatTime } from '@/lib/utils'
import type { Cita, EstadoCita } from '@/types'

type CitaView = Cita & {
  pacientes: { perfiles: { nombres: string; apellidos: string; dni: string } | null } | null
  especialidades: { nombre: string } | null
}

export default function MedicoCitasPage() {
  const supabase = createClient()
  const [citas, setCitas]         = useState<CitaView[]>([])
  const [loading, setLoading]     = useState(true)
  const [medicoId, setMedicoId]   = useState<string | null>(null)
  const [filtro, setFiltro]       = useState<EstadoCita | 'todas'>('todas')

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: med } = await supabase.from('medicos').select('id').eq('perfil_id', user.id).single()
    if (!med) { setLoading(false); return }

    setMedicoId(med.id)

    const { data } = await supabase
      .from('citas')
      .select('*, pacientes(perfiles(nombres, apellidos, dni)), especialidades(nombre)')
      .eq('medico_id', med.id)
      .order('fecha_cita', { ascending: false })
      .order('hora_cita')

    setCitas((data ?? []) as CitaView[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  async function cambiarEstado(id: string, nuevoEstado: EstadoCita) {
    await supabase.from('citas').update({ estado: nuevoEstado }).eq('id', id)
    toast.success('Estado actualizado')
    cargar()
  }

  const filtradas = citas.filter(c => filtro === 'todas' || c.estado === filtro)

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mis citas</h1>
        <p className="text-gray-500 text-sm mt-0.5">Gestiona tus consultas programadas</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(['todas', 'pendiente', 'confirmada', 'atendida', 'cancelada'] as const).map(f => (
          <button key={f} onClick={() => setFiltro(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filtro === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-200'
            }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {filtradas.length === 0 ? (
          <EmptyState type="citas" title="Sin citas" description="No hay citas en esta categoría." />
        ) : (
          <div className="space-y-3">
            {filtradas.map(cita => (
              <div key={cita.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">
                    {cita.pacientes?.perfiles?.nombres} {cita.pacientes?.perfiles?.apellidos}
                  </p>
                  <p className="text-xs text-gray-500">
                    DNI: {cita.pacientes?.perfiles?.dni} · {cita.especialidades?.nombre}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {formatDate(cita.fecha_cita)} · {formatTime(cita.hora_cita)}
                  </p>
                  {cita.motivo && <p className="text-xs text-gray-400 truncate">Motivo: {cita.motivo}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <EstadoCitaBadge estado={cita.estado} />
                  <PrioridadBadge prioridad={cita.prioridad} />
                  {(cita.estado === 'pendiente' || cita.estado === 'confirmada') && (
                    <select
                      value={cita.estado}
                      onChange={e => cambiarEstado(cita.id, e.target.value as EstadoCita)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white outline-none"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="confirmada">Confirmada</option>
                      <option value="atendida">Atendida</option>
                      <option value="cancelada">Cancelada</option>
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
