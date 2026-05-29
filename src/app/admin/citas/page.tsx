'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Calendar, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate, formatTime } from '@/lib/utils'
import type { Cita, EstadoCita } from '@/types'

type CitaAdmin = Cita & {
  pacientes: { perfiles: { nombres: string; apellidos: string; dni: string } | null } | null
  medicos: { perfiles: { nombres: string; apellidos: string } | null } | null
  especialidades: { nombre: string } | null
}

export default function CitasAdminPage() {
  const supabase = createClient()
  const [citas, setCitas]         = useState<CitaAdmin[]>([])
  const [loading, setLoading]     = useState(true)
  const [busqueda, setBusqueda]   = useState('')
  const [filtroEstado, setFiltroEstado] = useState<EstadoCita | 'todas'>('todas')

  const cargar = useCallback(async () => {
    setLoading(true)
    const q = supabase
      .from('citas')
      .select('*, pacientes(perfiles(nombres, apellidos, dni)), medicos(perfiles(nombres, apellidos)), especialidades(nombre)')
      .order('fecha_cita', { ascending: false })
      .order('hora_cita', { ascending: false })

    const { data } = await q
    setCitas((data ?? []) as CitaAdmin[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  async function cambiarEstado(id: string, nuevoEstado: EstadoCita) {
    const { error } = await supabase.from('citas').update({ estado: nuevoEstado }).eq('id', id)
    if (error) { toast.error('Error al actualizar'); return }
    toast.success(`Estado cambiado a: ${nuevoEstado}`)
    cargar()
  }

  const filtradas = citas.filter(c => {
    const matchEstado = filtroEstado === 'todas' || c.estado === filtroEstado
    if (!busqueda) return matchEstado
    const q = busqueda.toLowerCase()
    const matchBusqueda = (
      c.pacientes?.perfiles?.nombres.toLowerCase().includes(q) ||
      c.pacientes?.perfiles?.apellidos.toLowerCase().includes(q) ||
      c.pacientes?.perfiles?.dni.includes(busqueda) ||
      c.medicos?.perfiles?.nombres.toLowerCase().includes(q) ||
      c.codigo_confirmacion.toLowerCase().includes(q)
    )
    return matchEstado && matchBusqueda
  })

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de citas</h1>
          <p className="text-gray-500 text-sm mt-0.5">{citas.length} citas en el sistema</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 flex-1 min-w-[200px] shadow-sm">
          <Search className="h-4 w-4 text-gray-400" />
          <input
            value={busqueda} onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar paciente, médico o código..."
            className="text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none w-full"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['todas', 'pendiente', 'confirmada', 'atendida', 'cancelada', 'reprogramada'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFiltroEstado(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filtroEstado === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-200'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {filtradas.length === 0 ? (
          <div className="p-8"><EmptyState type="citas" title="Sin resultados" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Paciente</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Médico</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Especialidad</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Fecha / Hora</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Prioridad</th>
                  <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Cambiar estado</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.map(cita => (
                  <tr key={cita.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-gray-900">{cita.pacientes?.perfiles?.nombres} {cita.pacientes?.perfiles?.apellidos}</p>
                      <p className="text-xs text-gray-400">DNI: {cita.pacientes?.perfiles?.dni}</p>
                    </td>
                    <td className="py-3.5 px-4 text-gray-700">
                      Dr(a). {cita.medicos?.perfiles?.nombres} {cita.medicos?.perfiles?.apellidos}
                    </td>
                    <td className="py-3.5 px-4 text-gray-600">{cita.especialidades?.nombre}</td>
                    <td className="py-3.5 px-4 text-gray-700">
                      <p>{formatDate(cita.fecha_cita)}</p>
                      <p className="text-xs text-gray-400">{formatTime(cita.hora_cita)}</p>
                    </td>
                    <td className="py-3.5 px-4"><EstadoCitaBadge estado={cita.estado} /></td>
                    <td className="py-3.5 px-4"><PrioridadBadge prioridad={cita.prioridad} /></td>
                    <td className="py-3.5 px-4">
                      <select
                        value={cita.estado}
                        onChange={e => cambiarEstado(cita.id, e.target.value as EstadoCita)}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white outline-none focus:border-blue-400"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="atendida">Atendida</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="reprogramada">Reprogramada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
