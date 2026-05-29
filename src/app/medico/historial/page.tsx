'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PlusCircle, FileText, Search, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { historialSchema, type HistorialFormData } from '@/lib/validations'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate } from '@/lib/utils'
import type { HistorialMedico, Paciente } from '@/types'

export default function MedicoHistorialPage() {
  const supabase = createClient()
  const [historial, setHistorial]   = useState<HistorialMedico[]>([])
  const [pacientes, setPacientes]   = useState<Paciente[]>([])
  const [citas, setCitas]           = useState<{ id: string; fecha_cita: string }[]>([])
  const [medicoId, setMedicoId]     = useState<string | null>(null)
  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [showForm, setShowForm]     = useState(false)
  const [busqueda, setBusqueda]     = useState('')

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<HistorialFormData>({
    resolver: zodResolver(historialSchema),
  })

  const pacienteSeleccionado = watch('paciente_id')

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: med } = await supabase.from('medicos').select('id').eq('perfil_id', user.id).single()
    if (!med) { setLoading(false); return }

    setMedicoId(med.id)

    const [{ data: hist }, { data: pacs }] = await Promise.all([
      supabase
        .from('historial_medico')
        .select('*, pacientes(perfiles(nombres, apellidos)), citas(fecha_cita)')
        .eq('medico_id', med.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('pacientes')
        .select('*, perfiles(nombres, apellidos)')
        .order('created_at'),
    ])

    setHistorial((hist ?? []) as HistorialMedico[])
    setPacientes((pacs ?? []) as Paciente[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  // Cargar citas del paciente seleccionado
  useEffect(() => {
    if (!pacienteSeleccionado || !medicoId) { setCitas([]); return }
    supabase
      .from('citas')
      .select('id, fecha_cita')
      .eq('paciente_id', pacienteSeleccionado)
      .eq('medico_id', medicoId)
      .in('estado', ['confirmada', 'pendiente'])
      .then(({ data }) => setCitas(data ?? []))
  }, [pacienteSeleccionado, medicoId, supabase])

  async function onSubmit(data: HistorialFormData) {
    if (!medicoId) return
    setSaving(true)
    try {
      const { error } = await supabase.from('historial_medico').insert({
        paciente_id:     data.paciente_id,
        cita_id:         data.cita_id || null,
        medico_id:       medicoId,
        descripcion:     data.descripcion,
        diagnostico:     data.diagnostico || null,
        tratamiento:     data.tratamiento || null,
        recomendaciones: data.recomendaciones || null,
      })
      if (error) throw error

      // Actualizar cita a "atendida" si se vinculó
      if (data.cita_id) {
        await supabase.from('citas').update({ estado: 'atendida' }).eq('id', data.cita_id)
      }

      toast.success('Historial registrado correctamente')
      reset()
      setShowForm(false)
      cargar()
    } catch {
      toast.error('Error al registrar el historial')
    } finally {
      setSaving(false)
    }
  }

  const filtrado = historial.filter(h => {
    if (!busqueda) return true
    const pac = (h as HistorialMedico & { pacientes: { perfiles: { nombres: string; apellidos: string } | null } | null }).pacientes
    const q = busqueda.toLowerCase()
    return (
      pac?.perfiles?.nombres.toLowerCase().includes(q) ||
      pac?.perfiles?.apellidos.toLowerCase().includes(q) ||
      h.diagnostico?.toLowerCase().includes(q)
    )
  })

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Historial médico</h1>
          <p className="text-gray-500 text-sm mt-0.5">Registra y consulta atenciones de tus pacientes</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-56 shadow-sm">
            <Search className="h-4 w-4 text-gray-400" />
            <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar paciente..."
              className="text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none w-full" />
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <PlusCircle className="h-5 w-5" /> Registrar atención
          </button>
        </div>
      </div>

      <div className="card">
        {filtrado.length === 0 ? (
          <EmptyState type="historial" title="Sin historial" description="No hay registros de atenciones aún." />
        ) : (
          <div className="space-y-3">
            {(filtrado as Array<HistorialMedico & {
              pacientes: { perfiles: { nombres: string; apellidos: string } | null } | null
              citas: { fecha_cita: string } | null
            }>).map(item => (
              <div key={item.id} className="border border-gray-100 rounded-xl p-5 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {item.pacientes?.perfiles?.nombres} {item.pacientes?.perfiles?.apellidos}
                    </p>
                    <p className="text-xs text-gray-500">{formatDate(item.created_at)}</p>
                    <p className="text-sm text-gray-700 mt-2">{item.descripcion}</p>
                    {item.diagnostico && (
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Diagnóstico:</span> {item.diagnostico}
                      </p>
                    )}
                    {item.tratamiento && (
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Tratamiento:</span> {item.tratamiento}
                      </p>
                    )}
                    {item.recomendaciones && (
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Recomendaciones:</span> {item.recomendaciones}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); reset() }} title="Registrar atención médica" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Paciente *</label>
            <select {...register('paciente_id')} className={`form-input ${errors.paciente_id ? 'form-input-error' : ''}`}>
              <option value="">— Seleccionar paciente —</option>
              {(pacientes as Array<Paciente & { perfiles: { nombres: string; apellidos: string } | null }>).map(p => (
                <option key={p.id} value={p.id}>
                  {p.perfiles?.nombres} {p.perfiles?.apellidos}
                </option>
              ))}
            </select>
            {errors.paciente_id && <p className="mt-1 text-xs text-red-600">{errors.paciente_id.message}</p>}
          </div>

          {citas.length > 0 && (
            <div>
              <label className="form-label">Vincular a cita (opcional)</label>
              <select {...register('cita_id')} className="form-input">
                <option value="">Sin cita vinculada</option>
                {citas.map(c => (
                  <option key={c.id} value={c.id}>{formatDate(c.fecha_cita)}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="form-label">Descripción / Notas de la consulta *</label>
            <textarea
              {...register('descripcion')}
              rows={3}
              placeholder="Describe el motivo de la consulta y los hallazgos..."
              className={`form-input resize-none ${errors.descripcion ? 'form-input-error' : ''}`}
            />
            {errors.descripcion && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.descripcion.message}</p>}
          </div>

          <div>
            <label className="form-label">Diagnóstico</label>
            <textarea {...register('diagnostico')} rows={2} className="form-input resize-none" placeholder="Diagnóstico médico..." />
          </div>

          <div>
            <label className="form-label">Tratamiento indicado</label>
            <textarea {...register('tratamiento')} rows={2} className="form-input resize-none" placeholder="Medicamentos, dosis, procedimientos..." />
          </div>

          <div>
            <label className="form-label">Recomendaciones</label>
            <textarea {...register('recomendaciones')} rows={2} className="form-input resize-none" placeholder="Reposo, dieta, próxima cita, cuidados..." />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); reset() }} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-success">
              {saving ? 'Guardando...' : 'Registrar atención'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
