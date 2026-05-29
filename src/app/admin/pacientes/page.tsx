'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Users, Eye, ToggleLeft, ToggleRight, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { EstadoBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate, getInitials } from '@/lib/utils'

interface PacienteView {
  id: string
  codigo_paciente: string
  perfil_id: string
  perfiles: {
    id: string
    dni: string
    nombres: string
    apellidos: string
    email: string
    telefono: string | null
    fecha_nacimiento: string | null
    estado: 'activo' | 'inactivo'
    created_at: string
  } | null
}

export default function PacientesAdminPage() {
  const supabase = createClient()
  const [pacientes, setPacientes] = useState<PacienteView[]>([])
  const [loading, setLoading]     = useState(true)
  const [busqueda, setBusqueda]   = useState('')
  const [detalle, setDetalle]     = useState<PacienteView | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('pacientes')
      .select('*, perfiles(id, dni, nombres, apellidos, email, telefono, fecha_nacimiento, estado, created_at)')
      .order('created_at', { ascending: false })
    setPacientes((data ?? []) as PacienteView[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  async function toggleEstado(perfil_id: string, estadoActual: string) {
    const nuevoEstado = estadoActual === 'activo' ? 'inactivo' : 'activo'
    const { error } = await supabase.from('perfiles').update({ estado: nuevoEstado }).eq('id', perfil_id)
    if (error) { toast.error('Error al cambiar el estado'); return }
    toast.success(`Paciente ${nuevoEstado === 'activo' ? 'activado' : 'desactivado'}`)
    cargar()
  }

  const filtrados = pacientes.filter(p => {
    if (!busqueda) return true
    const q = busqueda.toLowerCase()
    const perf = p.perfiles
    return (
      perf?.dni.includes(busqueda) ||
      perf?.nombres.toLowerCase().includes(q) ||
      perf?.apellidos.toLowerCase().includes(q) ||
      perf?.email.toLowerCase().includes(q)
    )
  })

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pacientes</h1>
          <p className="text-gray-500 text-sm mt-0.5">{pacientes.length} pacientes registrados</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-72 shadow-sm">
          <Search className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            placeholder="Buscar por DNI, nombre o correo..."
            className="text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none w-full"
          />
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {filtrados.length === 0 ? (
          <div className="p-8">
            <EmptyState type="pacientes" title="Sin resultados" description="No se encontraron pacientes con ese criterio." />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Paciente</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">DNI</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Correo</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Código</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(pac => {
                const p = pac.perfiles
                return (
                  <tr key={pac.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
                          {p ? getInitials(p.nombres, p.apellidos) : '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{p?.nombres} {p?.apellidos}</p>
                          <p className="text-xs text-gray-400">{p?.telefono ?? '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-700">{p?.dni}</td>
                    <td className="py-3.5 px-4 text-gray-600">{p?.email}</td>
                    <td className="py-3.5 px-4 text-gray-600 font-medium">{pac.codigo_paciente}</td>
                    <td className="py-3.5 px-4">
                      <EstadoBadge estado={p?.estado ?? 'activo'} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setDetalle(pac)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => p && toggleEstado(p.id, p.estado)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                          title={p?.estado === 'activo' ? 'Desactivar' : 'Activar'}
                        >
                          {p?.estado === 'activo'
                            ? <ToggleRight className="h-4 w-4 text-green-500" />
                            : <ToggleLeft  className="h-4 w-4 text-gray-400" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal detalle */}
      {detalle && (
        <Modal open={!!detalle} onClose={() => setDetalle(null)} title="Detalle del paciente" size="md">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold">
                {detalle.perfiles ? getInitials(detalle.perfiles.nombres, detalle.perfiles.apellidos) : '?'}
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{detalle.perfiles?.nombres} {detalle.perfiles?.apellidos}</p>
                <EstadoBadge estado={detalle.perfiles?.estado ?? 'activo'} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <Field label="DNI" value={detalle.perfiles?.dni} />
              <Field label="Código paciente" value={detalle.codigo_paciente} />
              <Field label="Correo" value={detalle.perfiles?.email} />
              <Field label="Teléfono" value={detalle.perfiles?.telefono} />
              <Field label="Nacimiento" value={detalle.perfiles?.fecha_nacimiento ? formatDate(detalle.perfiles.fecha_nacimiento) : null} />
              <Field label="Registrado" value={detalle.perfiles?.created_at ? formatDate(detalle.perfiles.created_at) : null} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-gray-800 mt-0.5">{value ?? '—'}</p>
    </div>
  )
}
