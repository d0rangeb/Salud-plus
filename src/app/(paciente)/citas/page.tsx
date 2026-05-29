'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PlusCircle, Calendar, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { citaSchema, type CitaFormData } from '@/lib/validations'
import { Modal, ConfirmDialog } from '@/components/ui/Modal'
import { EstadoCitaBadge, PrioridadBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { formatDate, formatTime } from '@/lib/utils'
import type { Cita, Especialidad, Medico } from '@/types'

export default function CitasPage() {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const [citas, setCitas]                 = useState<Cita[]>([])
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([])
  const [medicos, setMedicos]             = useState<Medico[]>([])
  const [loading, setLoading]             = useState(true)
  const [saving, setSaving]               = useState(false)
  const [showForm, setShowForm]           = useState(false)
  const [citaACancelar, setCitaACancelar] = useState<string | null>(null)
  const [pacienteId, setPacienteId]       = useState<string | null>(null)
  const [perfilId, setPerfilId]           = useState<string | null>(null)
  const [filtro, setFiltro]               = useState<string>('todas')

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<CitaFormData>({
    resolver: zodResolver(citaSchema),
    defaultValues: { prioridad: 'media' },
  })

  const especialidadSeleccionada = watch('especialidad_id')

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    setPerfilId(user.id)

    const { data: pac } = await supabase
      .from('pacientes').select('id').eq('perfil_id', user.id).single()

    if (pac) {
      setPacienteId(pac.id)
      const { data } = await supabase
        .from('citas')
        .select('*, medicos(*, perfiles(nombres, apellidos)), especialidades(nombre)')
        .eq('paciente_id', pac.id)
        .order('fecha_cita', { ascending: false })
        .order('hora_cita', { ascending: false })
      setCitas((data ?? []) as Cita[])
    }

    const { data: esp } = await supabase.from('especialidades').select('*').eq('estado', 'activo').order('nombre')
    setEspecialidades((esp ?? []) as Especialidad[])

    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])
  useEffect(() => {
    if (searchParams.get('nueva') === '1') setShowForm(true)
  }, [searchParams])

  useEffect(() => {
    if (!especialidadSeleccionada) { setMedicos([]); return }
    supabase
      .from('medicos')
      .select('*, perfiles(nombres, apellidos)')
      .eq('especialidad_id', especialidadSeleccionada)
      .eq('estado', 'activo')
      .then(({ data }) => setMedicos((data ?? []) as Medico[]))
  }, [especialidadSeleccionada, supabase])

  async function onSubmit(data: CitaFormData) {
    if (!pacienteId) { toast.error('No se encontró tu perfil de paciente'); return }
    setSaving(true)
    try {
      const { error } = await supabase.from('citas').insert({
        paciente_id:    pacienteId,
        medico_id:      data.medico_id,
        especialidad_id: data.especialidad_id,
        fecha_cita:     data.fecha_cita,
        hora_cita:      data.hora_cita,
        motivo:         data.motivo,
        prioridad:      data.prioridad,
        estado:         'pendiente',
      })
      if (error) throw error

      // Notificación automática
      if (perfilId) {
        await supabase.from('notificaciones').insert({
          perfil_id: perfilId,
          titulo: 'Cita registrada',
          mensaje: `Tu cita para el ${data.fecha_cita} a las ${data.hora_cita} ha sido registrada. Estado: pendiente.`,
          tipo: 'cita',
        })
      }

      toast.success('Cita agendada correctamente')
      reset()
      setShowForm(false)
      cargar()
    } catch {
      toast.error('No se pudo agendar la cita. Intenta nuevamente.')
    } finally {
      setSaving(false)
    }
  }

  async function cancelarCita() {
    if (!citaACancelar) return
    const { error } = await supabase
      .from('citas').update({ estado: 'cancelada' }).eq('id', citaACancelar)
    if (error) { toast.error('Error al cancelar la cita'); return }

    if (perfilId) {
      await supabase.from('notificaciones').insert({
        perfil_id: perfilId,
        titulo: 'Cita cancelada',
        mensaje: 'Tu cita ha sido cancelada exitosamente.',
        tipo: 'cita',
      })
    }

    toast.success('Cita cancelada')
    setCitaACancelar(null)
    cargar()
  }

  const citasFiltradas = citas.filter(c =>
    filtro === 'todas' ? true : c.estado === filtro
  )

  const hoy = new Date().toISOString().split('T')[0]

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis citas</h1>
          <p className="text-gray-500 text-sm mt-0.5">Gestiona todas tus citas médicas</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <PlusCircle className="h-5 w-5" /> Nueva cita
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {['todas', 'pendiente', 'confirmada', 'atendida', 'cancelada'].map(f => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              filtro === f
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Lista de citas */}
      <div className="card">
        {citasFiltradas.length === 0 ? (
          <EmptyState
            type="citas"
            title="Sin citas"
            description="No tienes citas en esta categoría."
            action={
              <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
                <PlusCircle className="h-4 w-4" /> Agendar cita
              </button>
            }
          />
        ) : (
          <div className="space-y-3">
            {(citasFiltradas as Array<Cita & {
              medicos: { perfiles: { nombres: string; apellidos: string } | null } | null
              especialidades: { nombre: string } | null
            }>).map((cita) => {
              const esFutura = cita.fecha_cita >= hoy
              const puedeCancel = esFutura && (cita.estado === 'pendiente' || cita.estado === 'confirmada')
              return (
                <div key={cita.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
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
                    {cita.motivo && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">Motivo: {cita.motivo}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <EstadoCitaBadge estado={cita.estado} />
                    <PrioridadBadge prioridad={cita.prioridad} />
                    <p className="text-[10px] text-gray-400">#{cita.codigo_confirmacion}</p>
                    {puedeCancel && (
                      <button
                        onClick={() => setCitaACancelar(cita.id)}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 mt-1"
                      >
                        <X className="h-3.5 w-3.5" /> Cancelar
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal para nueva cita */}
      <Modal open={showForm} onClose={() => { setShowForm(false); reset() }} title="Agendar nueva cita" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          <div>
            <label className="form-label">Especialidad *</label>
            <select {...register('especialidad_id')} className={`form-input ${errors.especialidad_id ? 'form-input-error' : ''}`}>
              <option value="">— Selecciona especialidad —</option>
              {especialidades.map(e => (
                <option key={e.id} value={e.id}>{e.nombre}</option>
              ))}
            </select>
            {errors.especialidad_id && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.especialidad_id.message}</p>}
          </div>

          <div>
            <label className="form-label">Médico *</label>
            <select {...register('medico_id')} disabled={!especialidadSeleccionada} className={`form-input ${errors.medico_id ? 'form-input-error' : ''}`}>
              <option value="">— Selecciona médico —</option>
              {(medicos as Array<Medico & { perfiles: { nombres: string; apellidos: string } | null }>).map(m => (
                <option key={m.id} value={m.id}>
                  Dr(a). {m.perfiles?.nombres} {m.perfiles?.apellidos}
                </option>
              ))}
            </select>
            {errors.medico_id && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.medico_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Fecha *</label>
              <input
                {...register('fecha_cita')}
                type="date"
                min={hoy}
                className={`form-input ${errors.fecha_cita ? 'form-input-error' : ''}`}
              />
              {errors.fecha_cita && <p className="mt-1 text-xs text-red-600">{errors.fecha_cita.message}</p>}
            </div>
            <div>
              <label className="form-label">Horario *</label>
              <input
                {...register('hora_cita')}
                type="time"
                className={`form-input ${errors.hora_cita ? 'form-input-error' : ''}`}
              />
              {errors.hora_cita && <p className="mt-1 text-xs text-red-600">{errors.hora_cita.message}</p>}
            </div>
          </div>

          <div>
            <label className="form-label">Prioridad</label>
            <select {...register('prioridad')} className="form-input">
              <option value="baja">Baja — Consulta de rutina</option>
              <option value="media">Media — Síntomas moderados</option>
              <option value="alta">Alta — Requiere atención pronto</option>
              <option value="emergencia">Emergencia — Urgente</option>
            </select>
          </div>

          <div>
            <label className="form-label">Motivo de consulta *</label>
            <textarea
              {...register('motivo')}
              rows={3}
              placeholder="Describe brevemente el motivo de tu consulta..."
              className={`form-input resize-none ${errors.motivo ? 'form-input-error' : ''}`}
            />
            {errors.motivo && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5" />{errors.motivo.message}</p>}
          </div>

          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            La disponibilidad está sujeta a confirmación del médico. Recibirás una notificación con la confirmación.
          </p>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); reset() }} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <CheckCircle2 className="h-5 w-5" />
              {saving ? 'Agendando...' : 'Confirmar cita'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmar cancelación */}
      <ConfirmDialog
        open={!!citaACancelar}
        onClose={() => setCitaACancelar(null)}
        onConfirm={cancelarCita}
        title="Cancelar cita"
        message="¿Estás seguro de que deseas cancelar esta cita? Esta acción no se puede deshacer."
        confirmLabel="Sí, cancelar cita"
      />
    </div>
  )
}
