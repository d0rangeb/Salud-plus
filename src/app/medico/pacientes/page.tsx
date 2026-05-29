'use client'

import { useState, useEffect, useCallback } from 'react'
import { Users, Eye } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate, getInitials } from '@/lib/utils'

interface PacienteResumen {
  id: string
  codigo_paciente: string
  nombres: string
  apellidos: string
  dni: string
  email: string
  totalCitas: number
  ultimaCita: string | null
}

export default function MedicoPacientesPage() {
  const supabase = createClient()
  const [pacientes, setPacientes] = useState<PacienteResumen[]>([])
  const [loading, setLoading]     = useState(true)
  const [detalle, setDetalle]     = useState<PacienteResumen | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: med } = await supabase.from('medicos').select('id').eq('perfil_id', user.id).single()
    if (!med) { setLoading(false); return }

    const { data: citas } = await supabase
      .from('citas')
      .select('paciente_id, fecha_cita, pacientes(codigo_paciente, perfiles(nombres, apellidos, dni, email))')
      .eq('medico_id', med.id)
      .order('fecha_cita', { ascending: false })

    // Agrupar por paciente
    const map = new Map<string, PacienteResumen>()
    for (const c of citas ?? []) {
      const pac = (c.pacientes as unknown as { codigo_paciente: string; perfiles: { nombres: string; apellidos: string; dni: string; email: string } | null } | null)
      if (!pac) continue
      const perf = pac.perfiles
      if (!perf) continue
      if (!map.has(c.paciente_id)) {
        map.set(c.paciente_id, {
          id: c.paciente_id,
          codigo_paciente: pac.codigo_paciente,
          nombres: perf.nombres,
          apellidos: perf.apellidos,
          dni: perf.dni,
          email: perf.email,
          totalCitas: 0,
          ultimaCita: null,
        })
      }
      const entry = map.get(c.paciente_id)!
      entry.totalCitas++
      if (!entry.ultimaCita || c.fecha_cita > entry.ultimaCita) {
        entry.ultimaCita = c.fecha_cita
      }
    }

    setPacientes(Array.from(map.values()))
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mis pacientes</h1>
        <p className="text-gray-500 text-sm mt-0.5">{pacientes.length} pacientes asignados</p>
      </div>

      <div className="card">
        {pacientes.length === 0 ? (
          <EmptyState type="pacientes" title="Sin pacientes" description="Aún no tienes pacientes asignados." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pacientes.map(p => (
              <div key={p.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-card transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                    {getInitials(p.nombres, p.apellidos)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{p.nombres} {p.apellidos}</p>
                    <p className="text-xs text-gray-400">DNI: {p.dni}</p>
                  </div>
                </div>
                <div className="text-xs text-gray-500 space-y-1 mb-4">
                  <p>Código: <span className="font-medium text-gray-700">{p.codigo_paciente}</span></p>
                  <p>Citas totales: <span className="font-medium text-gray-700">{p.totalCitas}</span></p>
                  {p.ultimaCita && <p>Última cita: <span className="font-medium text-gray-700">{formatDate(p.ultimaCita)}</span></p>}
                </div>
                <button
                  onClick={() => setDetalle(p)}
                  className="btn-secondary text-xs px-3 py-1.5 w-full"
                >
                  <Eye className="h-3.5 w-3.5" /> Ver detalle
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {detalle && (
        <Modal open={!!detalle} onClose={() => setDetalle(null)} title="Detalle del paciente" size="sm">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold">
                {getInitials(detalle.nombres, detalle.apellidos)}
              </div>
              <div>
                <p className="font-bold text-lg text-gray-900">{detalle.nombres} {detalle.apellidos}</p>
                <p className="text-gray-500 text-xs">{detalle.codigo_paciente}</p>
              </div>
            </div>
            <Field label="DNI" value={detalle.dni} />
            <Field label="Correo" value={detalle.email} />
            <Field label="Total de citas" value={String(detalle.totalCitas)} />
            {detalle.ultimaCita && <Field label="Última cita" value={formatDate(detalle.ultimaCita)} />}
          </div>
        </Modal>
      )}
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-gray-800">{value}</p>
    </div>
  )
}
