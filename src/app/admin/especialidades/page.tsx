'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { PlusCircle, Pencil, ToggleLeft, ToggleRight, Stethoscope } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { especialidadSchema, type EspecialidadFormData } from '@/lib/validations'
import { Modal } from '@/components/ui/Modal'
import { EstadoBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import type { Especialidad } from '@/types'

export default function EspecialidadesAdminPage() {
  const supabase = createClient()
  const [items, setItems]       = useState<Especialidad[]>([])
  const [loading, setLoading]   = useState(true)
  const [saving, setSaving]     = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState<Especialidad | null>(null)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<EspecialidadFormData>({
    resolver: zodResolver(especialidadSchema),
    defaultValues: { estado: 'activo' },
  })

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('especialidades').select('*').order('nombre')
    setItems((data ?? []) as Especialidad[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  function abrirEditar(esp: Especialidad) {
    setEditando(esp)
    setValue('nombre', esp.nombre)
    setValue('descripcion', esp.descripcion ?? '')
    setValue('icono', esp.icono ?? '')
    setValue('estado', esp.estado)
    setShowForm(true)
  }

  function cerrarForm() {
    setShowForm(false)
    setEditando(null)
    reset({ estado: 'activo' })
  }

  async function onSubmit(data: EspecialidadFormData) {
    setSaving(true)
    try {
      if (editando) {
        const { error } = await supabase
          .from('especialidades').update(data).eq('id', editando.id)
        if (error) throw error
        toast.success('Especialidad actualizada')
      } else {
        const { error } = await supabase.from('especialidades').insert(data)
        if (error) throw error
        toast.success('Especialidad creada')
      }
      cerrarForm()
      cargar()
    } catch {
      toast.error('Error al guardar la especialidad')
    } finally {
      setSaving(false)
    }
  }

  async function toggleEstado(esp: Especialidad) {
    const nuevoEstado = esp.estado === 'activo' ? 'inactivo' : 'activo'
    await supabase.from('especialidades').update({ estado: nuevoEstado }).eq('id', esp.id)
    toast.success(`Especialidad ${nuevoEstado === 'activo' ? 'activada' : 'desactivada'}`)
    cargar()
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Especialidades médicas</h1>
          <p className="text-gray-500 text-sm mt-0.5">{items.length} especialidades registradas</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <PlusCircle className="h-5 w-5" /> Nueva especialidad
        </button>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <EmptyState type="especialidades" title="Sin especialidades" description="Crea la primera especialidad del sistema." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(esp => (
              <div key={esp.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-card transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Stethoscope className="h-6 w-6 text-blue-600" />
                  </div>
                  <EstadoBadge estado={esp.estado} />
                </div>
                <p className="font-bold text-gray-900 text-base">{esp.nombre}</p>
                {esp.descripcion && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{esp.descripcion}</p>
                )}
                <div className="flex items-center gap-2 mt-4">
                  <button onClick={() => abrirEditar(esp)} className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5">
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => toggleEstado(esp)}
                    className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
                      esp.estado === 'activo'
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-green-50 text-green-600 hover:bg-green-100'
                    }`}
                  >
                    {esp.estado === 'activo'
                      ? <><ToggleRight className="h-3.5 w-3.5" /> Desactivar</>
                      : <><ToggleLeft  className="h-3.5 w-3.5" /> Activar</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={showForm}
        onClose={cerrarForm}
        title={editando ? 'Editar especialidad' : 'Nueva especialidad'}
        size="md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="form-label">Nombre *</label>
            <input {...register('nombre')} className={`form-input ${errors.nombre ? 'form-input-error' : ''}`} placeholder="Ej: Cardiología" />
            {errors.nombre && <p className="mt-1 text-xs text-red-600">{errors.nombre.message}</p>}
          </div>
          <div>
            <label className="form-label">Descripción</label>
            <textarea {...register('descripcion')} rows={3} className="form-input resize-none" placeholder="Describe brevemente la especialidad..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Ícono (nombre Lucide)</label>
              <input {...register('icono')} className="form-input" placeholder="stethoscope" />
            </div>
            <div>
              <label className="form-label">Estado</label>
              <select {...register('estado')} className="form-input">
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={cerrarForm} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Guardando...' : editando ? 'Actualizar' : 'Crear especialidad'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
