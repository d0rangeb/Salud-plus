'use client'

import { useState, useEffect, useCallback } from 'react'
import { FileText, ChevronDown, ChevronUp } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatDate } from '@/lib/utils'
import type { HistorialMedico } from '@/types'

export default function HistorialPage() {
  const supabase = createClient()
  const [historial, setHistorial] = useState<HistorialMedico[]>([])
  const [loading, setLoading]     = useState(true)
  const [expandido, setExpandido] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: pac } = await supabase
      .from('pacientes').select('id').eq('perfil_id', user.id).single()

    if (pac) {
      const { data } = await supabase
        .from('historial_medico')
        .select('*, medicos(*, perfiles(nombres, apellidos)), citas(fecha_cita, especialidades(nombre))')
        .eq('paciente_id', pac.id)
        .order('created_at', { ascending: false })

      setHistorial((data ?? []) as HistorialMedico[])
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  if (loading) return <PageLoader />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Historial médico</h1>
        <p className="text-gray-500 text-sm mt-0.5">Registro de todas tus atenciones médicas</p>
      </div>

      <div className="card">
        {historial.length === 0 ? (
          <EmptyState
            type="historial"
            title="Sin historial médico"
            description="Aún no tienes registros de atenciones médicas. Aparecerán aquí después de tus consultas."
          />
        ) : (
          <div className="space-y-3">
            {(historial as Array<HistorialMedico & {
              medicos: { perfiles: { nombres: string; apellidos: string } | null } | null
              citas: { fecha_cita: string; especialidades: { nombre: string } | null } | null
            }>).map((item) => {
              const abierto = expandido === item.id
              return (
                <div key={item.id} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandido(abierto ? null : item.id)}
                    className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        Dr(a). {item.medicos?.perfiles?.nombres} {item.medicos?.perfiles?.apellidos}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.citas?.especialidades?.nombre} · {formatDate(item.created_at)}
                      </p>
                    </div>
                    {abierto ? <ChevronUp className="h-5 w-5 text-gray-400" /> : <ChevronDown className="h-5 w-5 text-gray-400" />}
                  </button>

                  {abierto && (
                    <div className="px-4 pb-5 bg-gray-50 border-t border-gray-100 space-y-4">
                      <Field label="Descripción / Consulta" value={item.descripcion} />
                      {item.diagnostico && <Field label="Diagnóstico" value={item.diagnostico} />}
                      {item.tratamiento && <Field label="Tratamiento indicado" value={item.tratamiento} />}
                      {item.recomendaciones && <Field label="Recomendaciones" value={item.recomendaciones} />}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string | null }) {
  if (!value) return null
  return (
    <div className="pt-3">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm text-gray-800">{value}</p>
    </div>
  )
}
