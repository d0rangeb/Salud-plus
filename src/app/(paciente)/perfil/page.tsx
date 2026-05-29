'use client'

import { useState, useEffect, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { UserCircle, Save, AlertCircle, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { perfilSchema, type PerfilFormData } from '@/lib/validations'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { EstadoBadge } from '@/components/ui/Badge'
import { formatDate, getInitials } from '@/lib/utils'
import type { Perfil, Paciente } from '@/types'

export default function PerfilPage() {
  const supabase = createClient()
  const [perfil, setPerfil]   = useState<Perfil | null>(null)
  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<PerfilFormData>({
    resolver: zodResolver(perfilSchema),
  })

  const cargar = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: p } = await supabase
      .from('perfiles').select('*').eq('id', user.id).single()

    const { data: pac } = await supabase
      .from('pacientes').select('*').eq('perfil_id', user.id).single()

    if (p) {
      setPerfil(p as Perfil)
      setPaciente(pac as Paciente)
      reset({
        nombres: p.nombres,
        apellidos: p.apellidos,
        telefono: p.telefono ?? '',
        fecha_nacimiento: p.fecha_nacimiento ?? '',
        direccion: p.direccion ?? '',
      })
    }
    setLoading(false)
  }, [supabase, reset])

  useEffect(() => { cargar() }, [cargar])

  async function onSubmit(data: PerfilFormData) {
    if (!perfil) return
    setSaving(true)
    const { error } = await supabase
      .from('perfiles')
      .update({
        nombres: data.nombres,
        apellidos: data.apellidos,
        telefono: data.telefono || null,
        fecha_nacimiento: data.fecha_nacimiento || null,
        direccion: data.direccion || null,
      })
      .eq('id', perfil.id)

    if (error) {
      toast.error('Error al actualizar el perfil')
    } else {
      toast.success('Perfil actualizado correctamente')
      cargar()
    }
    setSaving(false)
  }

  if (loading) return <PageLoader />
  if (!perfil)  return <p className="text-gray-500">No se encontró el perfil</p>

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi perfil</h1>
        <p className="text-gray-500 text-sm mt-0.5">Gestiona tu información personal</p>
      </div>

      {/* Avatar y datos fijos */}
      <div className="card flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {getInitials(perfil.nombres, perfil.apellidos)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-bold text-gray-900">{perfil.nombres} {perfil.apellidos}</p>
          <p className="text-sm text-gray-500">{perfil.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs bg-gray-100 px-2.5 py-1 rounded-full text-gray-600 font-medium">
              DNI: {perfil.dni}
            </span>
            {paciente && (
              <span className="text-xs bg-blue-100 px-2.5 py-1 rounded-full text-blue-700 font-medium">
                {paciente.codigo_paciente}
              </span>
            )}
            <EstadoBadge estado={perfil.estado} />
          </div>
        </div>
      </div>

      {/* Formulario editable */}
      <div className="card">
        <h2 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
          <UserCircle className="h-5 w-5 text-blue-600" /> Datos personales
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Nombres *</label>
              <input {...register('nombres')} className={`form-input ${errors.nombres ? 'form-input-error' : ''}`} />
              {errors.nombres && <p className="mt-1 text-xs text-red-600">{errors.nombres.message}</p>}
            </div>
            <div>
              <label className="form-label">Apellidos *</label>
              <input {...register('apellidos')} className={`form-input ${errors.apellidos ? 'form-input-error' : ''}`} />
              {errors.apellidos && <p className="mt-1 text-xs text-red-600">{errors.apellidos.message}</p>}
            </div>
          </div>

          <div>
            <label className="form-label">Correo electrónico</label>
            <input
              value={perfil.email}
              disabled
              className="form-input bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 mt-1">El correo no puede modificarse aquí</p>
          </div>

          <div>
            <label className="form-label">DNI</label>
            <input
              value={perfil.dni}
              disabled
              className="form-input bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Teléfono</label>
              <input
                {...register('telefono')}
                type="tel"
                inputMode="numeric"
                maxLength={9}
                placeholder="987654321"
                className={`form-input ${errors.telefono ? 'form-input-error' : ''}`}
              />
              {errors.telefono && <p className="mt-1 text-xs text-red-600">{errors.telefono.message}</p>}
            </div>
            <div>
              <label className="form-label">Fecha de nacimiento</label>
              <input {...register('fecha_nacimiento')} type="date" className="form-input" />
            </div>
          </div>

          <div>
            <label className="form-label">Dirección</label>
            <input {...register('direccion')} type="text" placeholder="Tu dirección" className="form-input" />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || !isDirty}
              className="btn-primary"
            >
              {saving ? <><span className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />Guardando...</> : <><Save className="h-4 w-4" />Guardar cambios</>}
            </button>
          </div>
        </form>
      </div>

      {/* Datos del paciente */}
      {paciente && (
        <div className="card">
          <h2 className="font-bold text-gray-800 mb-4">Datos de emergencia</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <InfoField label="Contacto de emergencia" value={paciente.contacto_emergencia} />
            <InfoField label="Teléfono emergencia" value={paciente.telefono_emergencia} />
            {paciente.observaciones && (
              <div className="col-span-2">
                <InfoField label="Observaciones médicas" value={paciente.observaciones} />
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-4">
            Para actualizar los datos de emergencia, contacta al personal administrativo.
          </p>
        </div>
      )}

    </div>
  )
}

function InfoField({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-gray-800 mt-0.5">{value ?? '—'}</p>
    </div>
  )
}
