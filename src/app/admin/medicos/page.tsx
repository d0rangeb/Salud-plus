'use client'

import { useState, useEffect, useCallback } from 'react'
import { PlusCircle, Pencil, ToggleLeft, ToggleRight, UserCog, Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { EstadoBadge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageLoader } from '@/components/ui/LoadingSpinner'
import { getInitials } from '@/lib/utils'
import type { Especialidad } from '@/types'

const medicoFormSchema = z.object({
  nombres:          z.string().min(2),
  apellidos:        z.string().min(2),
  email:            z.string().email(),
  dni:              z.string().length(8).regex(/^\d{8}$/),
  especialidad_id:  z.string().min(1, 'Selecciona especialidad'),
  numero_colegiatura: z.string().min(4),
  experiencia_anios: z.coerce.number().min(0),
  consultorio:      z.string().optional(),
  descripcion:      z.string().optional(),
})

type MedicoFormData = z.infer<typeof medicoFormSchema>

interface MedicoView {
  id: string
  numero_colegiatura: string
  experiencia_anios: number
  consultorio: string | null
  estado: 'activo' | 'inactivo'
  perfil_id: string
  perfiles: { nombres: string; apellidos: string; email: string; dni: string } | null
  especialidades: { nombre: string } | null
}

export default function MedicosAdminPage() {
  const supabase = createClient()
  const [medicos, setMedicos]           = useState<MedicoView[]>([])
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([])
  const [loading, setLoading]           = useState(true)
  const [saving, setSaving]             = useState(false)
  const [showForm, setShowForm]         = useState(false)
  const [editando, setEditando]         = useState<MedicoView | null>(null)
  const [busqueda, setBusqueda]         = useState('')

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<MedicoFormData>({
    resolver: zodResolver(medicoFormSchema),
  })

  const cargar = useCallback(async () => {
    setLoading(true)
    const [{ data: meds }, { data: esps }] = await Promise.all([
      supabase
        .from('medicos')
        .select('*, perfiles(nombres, apellidos, email, dni), especialidades(nombre)')
        .order('created_at', { ascending: false }),
      supabase.from('especialidades').select('*').eq('estado', 'activo').order('nombre'),
    ])
    setMedicos((meds ?? []) as MedicoView[])
    setEspecialidades((esps ?? []) as Especialidad[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { cargar() }, [cargar])

  function abrirEditar(m: MedicoView) {
    setEditando(m)
    setValue('nombres', m.perfiles?.nombres ?? '')
    setValue('apellidos', m.perfiles?.apellidos ?? '')
    setValue('email', m.perfiles?.email ?? '')
    setValue('dni', m.perfiles?.dni ?? '')
    setValue('especialidad_id', '')
    setValue('numero_colegiatura', m.numero_colegiatura)
    setValue('experiencia_anios', m.experiencia_anios)
    setValue('consultorio', m.consultorio ?? '')
    setShowForm(true)
  }

  function cerrarForm() { setShowForm(false); setEditando(null); reset() }

  async function onSubmit(data: MedicoFormData) {
    setSaving(true)
    try {
      if (editando) {
        await supabase.from('medicos').update({
          especialidad_id: data.especialidad_id,
          numero_colegiatura: data.numero_colegiatura,
          experiencia_anios: data.experiencia_anios,
          consultorio: data.consultorio,
          descripcion: data.descripcion,
        }).eq('id', editando.id)
        toast.success('Médico actualizado')
      } else {
        toast('Para crear médicos, regístrate con rol "medico" desde el panel de auth de Supabase.', { icon: 'ℹ️' })
      }
      cerrarForm()
      cargar()
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  async function toggleEstado(med: MedicoView) {
    const nuevo = med.estado === 'activo' ? 'inactivo' : 'activo'
    await supabase.from('medicos').update({ estado: nuevo }).eq('id', med.id)
    toast.success(`Médico ${nuevo === 'activo' ? 'activado' : 'desactivado'}`)
    cargar()
  }

  const filtrados = medicos.filter(m => {
    if (!busqueda) return true
    const q = busqueda.toLowerCase()
    return (
      m.perfiles?.nombres.toLowerCase().includes(q) ||
      m.perfiles?.apellidos.toLowerCase().includes(q) ||
      m.perfiles?.dni.includes(busqueda) ||
      m.especialidades?.nombre.toLowerCase().includes(q)
    )
  })

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Médicos</h1>
          <p className="text-gray-500 text-sm mt-0.5">{medicos.length} médicos registrados</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 w-64 shadow-sm">
            <Search className="h-4 w-4 text-gray-400" />
            <input
              value={busqueda} onChange={e => setBusqueda(e.target.value)}
              placeholder="Buscar médico..."
              className="text-sm text-gray-600 placeholder-gray-400 bg-transparent outline-none w-full"
            />
          </div>
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        {filtrados.length === 0 ? (
          <div className="p-8">
            <EmptyState title="Sin médicos" description="No se encontraron médicos con ese criterio." />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3.5 px-5 text-xs font-semibold text-gray-500 uppercase">Médico</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Especialidad</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Colegiatura</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Exp.</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Consultorio</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map(med => (
                <tr key={med.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                        {med.perfiles ? getInitials(med.perfiles.nombres, med.perfiles.apellidos) : 'M'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Dr(a). {med.perfiles?.nombres} {med.perfiles?.apellidos}</p>
                        <p className="text-xs text-gray-400">{med.perfiles?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-gray-700">{med.especialidades?.nombre}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-700">{med.numero_colegiatura}</td>
                  <td className="py-3.5 px-4 text-gray-600">{med.experiencia_anios} años</td>
                  <td className="py-3.5 px-4 text-gray-600">{med.consultorio ?? '—'}</td>
                  <td className="py-3.5 px-4"><EstadoBadge estado={med.estado} /></td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => abrirEditar(med)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-500 hover:text-blue-600">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => toggleEstado(med)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
                        {med.estado === 'activo'
                          ? <ToggleRight className="h-4 w-4 text-green-500" />
                          : <ToggleLeft  className="h-4 w-4 text-gray-400" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={showForm} onClose={cerrarForm} title="Editar médico" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Nombres</label>
              <input {...register('nombres')} disabled className="form-input bg-gray-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="form-label">Apellidos</label>
              <input {...register('apellidos')} disabled className="form-input bg-gray-50 cursor-not-allowed" />
            </div>
          </div>
          <div>
            <label className="form-label">Especialidad *</label>
            <select {...register('especialidad_id')} className={`form-input ${errors.especialidad_id ? 'form-input-error' : ''}`}>
              <option value="">— Seleccionar —</option>
              {especialidades.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">N° Colegiatura *</label>
              <input {...register('numero_colegiatura')} className="form-input" />
            </div>
            <div>
              <label className="form-label">Años de experiencia</label>
              <input {...register('experiencia_anios')} type="number" min="0" className="form-input" />
            </div>
          </div>
          <div>
            <label className="form-label">Consultorio</label>
            <input {...register('consultorio')} className="form-input" placeholder="Ej: Consultorio 201" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={cerrarForm} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Guardando...' : 'Actualizar médico'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
